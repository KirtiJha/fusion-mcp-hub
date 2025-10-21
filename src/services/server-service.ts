import { ObjectId } from "mongodb";
import {
  getServersCollection,
  getSubmissionsCollection,
  getRatingsCollection,
  getAnalyticsCollection,
} from "@/lib/db/mongodb";
import {
  MCPServerDocument,
  ServerSubmissionDocument,
  ServerFilters,
  ValidationResults,
  MCPServer,
  PaginationInfo,
} from "@/types/community";

/**
 * Sanitize user input for safe use in MongoDB regex queries
 * Escapes special regex characters to prevent ReDoS attacks
 */
function sanitizeRegexInput(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class ServerService {
  async getAllServers(
    filters: ServerFilters = {}
  ): Promise<{ servers: MCPServer[]; pagination: PaginationInfo }> {
    const collection = await getServersCollection();

    const query: Record<string, unknown> = {};

    // Status filter (default to approved for public access)
    if (filters.status) {
      query.status = filters.status;
    } else {
      query.status = "approved";
    }

    if (filters.category && filters.category !== "all") {
      query.category = filters.category;
    }

    if (filters.language && filters.language !== "all") {
      query.language = filters.language;
    }

    if (filters.search) {
      const sanitizedSearch = sanitizeRegexInput(filters.search);
      query.$or = [
        { name: { $regex: sanitizedSearch, $options: "i" } },
        { description: { $regex: sanitizedSearch, $options: "i" } },
        { tags: { $in: [new RegExp(sanitizedSearch, "i")] } },
        { "author.name": { $regex: sanitizedSearch, $options: "i" } },
      ];
    }

    let sort: Record<string, 1 | -1> = {};
    switch (filters.sortBy) {
      case "popularity":
        sort = { downloadCount: -1, viewCount: -1 };
        break;
      case "rating":
        sort = { ratingAvg: -1, ratingCount: -1 };
        break;
      case "recent":
        sort = { submittedAt: -1 };
        break;
      case "alphabetical":
        sort = { name: 1 };
        break;
      default:
        sort = { downloadCount: -1, ratingAvg: -1 };
    }

    const limit = Math.min(filters.limit || 50, 100); // Max 100 items per request
    const skip = filters.skip || 0;

    const [serversData, total] = await Promise.all([
      collection.find(query).sort(sort).limit(limit).skip(skip).toArray(),
      collection.countDocuments(query),
    ]);

    // Convert MongoDB documents to MCPServer type (remove _id)
    const servers: MCPServer[] = serversData.map((doc) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { _id, ...server } = doc as unknown as MCPServerDocument;
      return server;
    });

    const pagination: PaginationInfo = {
      page: Math.floor(skip / limit) + 1,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: skip + limit < total,
      hasPrev: skip > 0,
    };

    return { servers, pagination };
  }

  async getServerById(id: string): Promise<MCPServer | null> {
    const collection = await getServersCollection();
    const server = (await collection.findOne({
      id,
      status: "approved",
    })) as MCPServerDocument | null;

    if (server) {
      // Increment view count asynchronously
      collection
        .updateOne(
          { id },
          {
            $inc: { viewCount: 1 },
            $set: { lastUpdated: new Date() },
          }
        )
        .catch(console.error);

      // Record analytics
      this.recordAnalytics(id, "view").catch(console.error);
    }

    return server ? this.convertToPublicServer(server) : null;
  }

  async submitServer(
    serverData: Partial<MCPServerDocument>,
    submittedBy: string,
    submissionType: "ui" | "cli" | "api"
  ) {
    const submissionsCollection = await getSubmissionsCollection();

    // Generate unique ID for the server
    const serverId = `${serverData.name
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "-")}-${Date.now()}`;

    // Validate server data
    const validationResults = await this.validateServer(serverData);

    const submission: Omit<ServerSubmissionDocument, "_id"> = {
      submissionId: `sub_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      serverData: {
        ...serverData,
        id: serverId,
        status: "pending",
        submittedBy,
        submittedAt: new Date(),
        downloadCount: 0,
        viewCount: 0,
        ratingAvg: 0,
        ratingCount: 0,
        lastUpdated: new Date(),
      } as MCPServerDocument,
      submissionType,
      status: validationResults.errors.length > 0 ? "needs_changes" : "pending",
      submittedBy,
      submittedAt: new Date(),
      validationResults,
    };

    const result = await submissionsCollection.insertOne({
      ...submission,
      _id: new ObjectId(),
    });

    return { ...submission, _id: result.insertedId };
  }

  async validateServer(
    serverData: Partial<MCPServerDocument>
  ): Promise<ValidationResults> {
    const results: ValidationResults = {
      schemaValid: true,
      githubAccessible: false,
      npmPackageExists: false,
      errors: [],
      warnings: [],
    };

    // Schema validation
    const requiredFields = [
      "name",
      "description",
      "version",
      "language",
      "category",
    ];
    for (const field of requiredFields) {
      if (!serverData[field as keyof MCPServerDocument]) {
        results.errors.push(`Missing required field: ${field}`);
        results.schemaValid = false;
      }
    }

    // Validate name uniqueness
    if (serverData.name) {
      const collection = await getServersCollection();
      const existingServer = await collection.findOne({
        name: serverData.name,
        status: { $in: ["approved", "pending"] },
      });

      if (existingServer) {
        results.errors.push("A server with this name already exists");
        results.schemaValid = false;
      }
    }

    // GitHub validation
    if (serverData.githubUrl) {
      try {
        const repoPath = serverData.githubUrl.replace(
          "https://github.com/",
          ""
        );
        const response = await fetch(
          `https://api.github.com/repos/${repoPath}`,
          {
            headers: {
              "User-Agent": "MCP-Hub-Validator",
            },
          }
        );
        results.githubAccessible = response.ok;
        if (!response.ok) {
          results.warnings.push("GitHub repository not accessible or private");
        }
      } catch {
        results.warnings.push("Unable to validate GitHub repository");
      }
    }

    // NPM validation
    if (serverData.npmPackage) {
      try {
        const response = await fetch(
          `https://registry.npmjs.org/${serverData.npmPackage}`
        );
        results.npmPackageExists = response.ok;
        if (!response.ok) {
          results.warnings.push("NPM package not found in registry");
        }
      } catch {
        results.warnings.push("Unable to validate NPM package");
      }
    }

    return results;
  }

  async rateServer(
    serverId: string,
    userId: string,
    rating: number,
    comment?: string
  ) {
    const ratingsCollection = await getRatingsCollection();

    if (rating < 1 || rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }

    const existingRating = await ratingsCollection.findOne({
      serverId,
      userId,
    });

    if (existingRating) {
      // Update existing rating
      await ratingsCollection.updateOne(
        { serverId, userId },
        {
          $set: {
            rating,
            comment,
            updatedAt: new Date(),
          },
        }
      );
    } else {
      // Create new rating
      await ratingsCollection.insertOne({
        _id: new ObjectId(),
        serverId,
        userId,
        rating,
        comment,
        helpful: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Update server rating average
    await this.updateServerRatingAverage(serverId);
  }

  async getServerRatings(serverId: string, limit = 10, skip = 0) {
    const ratingsCollection = await getRatingsCollection();

    const ratings = await ratingsCollection
      .find({ serverId })
      .sort({ helpful: -1, createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .toArray();

    const total = await ratingsCollection.countDocuments({ serverId });

    return { ratings, total };
  }

  private async updateServerRatingAverage(serverId: string) {
    const ratingsCollection = await getRatingsCollection();
    const serversCollection = await getServersCollection();

    const ratings = await ratingsCollection.find({ serverId }).toArray();

    if (ratings.length > 0) {
      const avgRating =
        ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

      await serversCollection.updateOne(
        { id: serverId },
        {
          $set: {
            ratingAvg: Math.round(avgRating * 100) / 100,
            ratingCount: ratings.length,
            lastUpdated: new Date(),
          },
        }
      );
    }
  }

  async incrementDownloadCount(serverId: string) {
    const collection = await getServersCollection();
    await collection.updateOne(
      { id: serverId },
      {
        $inc: { downloadCount: 1 },
        $set: { lastUpdated: new Date() },
      }
    );

    // Record analytics
    await this.recordAnalytics(serverId, "download");
  }

  async recordAnalytics(
    serverId: string,
    action: "view" | "download" | "test"
  ) {
    const analyticsCollection = await getAnalyticsCollection();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const update: Record<string, unknown> = {};
    switch (action) {
      case "view":
        update.$inc = { views: 1 };
        break;
      case "download":
        update.$inc = { downloads: 1 };
        break;
      case "test":
        update.$inc = { testRuns: 1 };
        break;
    }

    await analyticsCollection.updateOne({ serverId, date: today }, update, {
      upsert: true,
    });
  }

  async getCategories() {
    const collection = await getServersCollection();

    const categories = await collection
      .aggregate([
        { $match: { status: "approved" } },
        {
          $group: {
            _id: "$category",
            count: { $sum: 1 },
            avgRating: { $avg: "$ratingAvg" },
          },
        },
        { $sort: { count: -1 } },
      ])
      .toArray();

    return categories.map((cat) => ({
      name: cat._id,
      count: cat.count,
      avgRating: Math.round((cat.avgRating || 0) * 100) / 100,
    }));
  }

  async getPopularServers(limit = 10) {
    const collection = await getServersCollection();

    return await collection
      .find({ status: "approved" })
      .sort({ downloadCount: -1, ratingAvg: -1 })
      .limit(limit)
      .toArray();
  }

  async searchServers(searchTerm: string, limit = 20) {
    const collection = await getServersCollection();

    const sanitizedSearch = sanitizeRegexInput(searchTerm);
    const results = await collection
      .find({
        status: "approved",
        $or: [
          { name: { $regex: sanitizedSearch, $options: "i" } },
          { description: { $regex: sanitizedSearch, $options: "i" } },
          { tags: { $in: [new RegExp(sanitizedSearch, "i")] } },
          { category: { $regex: sanitizedSearch, $options: "i" } },
          { language: { $regex: sanitizedSearch, $options: "i" } },
        ],
      })
      .sort({ downloadCount: -1, ratingAvg: -1 })
      .limit(limit)
      .toArray();

    return results.map((result) =>
      this.convertToPublicServer(result as MCPServerDocument)
    );
  }

  async getAllSubmissions(
    filters: {
      status?: "pending" | "approved" | "rejected" | "needs_changes";
      limit?: number;
      skip?: number;
    } = {}
  ) {
    const collection = await getSubmissionsCollection();

    const query: Record<string, unknown> = {};
    if (filters.status) {
      query.status = filters.status;
    }

    const limit = Math.min(filters.limit || 50, 100);
    const skip = filters.skip || 0;

    const [submissions, total] = await Promise.all([
      collection
        .find(query)
        .sort({ submittedAt: -1 })
        .limit(limit)
        .skip(skip)
        .toArray(),
      collection.countDocuments(query),
    ]);

    const pagination = {
      page: Math.floor(skip / limit) + 1,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNext: skip + limit < total,
      hasPrev: skip > 0,
    };

    return { submissions, pagination };
  }

  async getSubmissionById(submissionId: string) {
    const collection = await getSubmissionsCollection();
    return await collection.findOne({ submissionId });
  }

  async reviewSubmission(
    submissionId: string,
    action: "approve" | "reject",
    reviewedBy: string,
    reviewNotes?: string
  ) {
    const submissionsCollection = await getSubmissionsCollection();
    const serversCollection = await getServersCollection();

    const submission = await submissionsCollection.findOne({ submissionId });
    if (!submission) {
      throw new Error("Submission not found");
    }

    const now = new Date();
    const updateData = {
      status: action === "approve" ? "approved" : "rejected",
      reviewedBy,
      reviewedAt: now,
      reviewNotes,
    };

    // Update submission status
    await submissionsCollection.updateOne(
      { submissionId },
      { $set: updateData }
    );

    // If approved, add to servers collection
    if (action === "approve") {
      const serverData = {
        ...submission.serverData,
        status: "approved" as const,
        approvedBy: reviewedBy,
        approvedAt: now,
        lastUpdated: now,
      };

      await serversCollection.insertOne({
        ...serverData,
        _id: new ObjectId(),
      });
    }

    return { ...submission, ...updateData };
  }

  // New methods for GitHub integration
  async getServerByGitHubUrl(githubUrl: string): Promise<MCPServer | null> {
    const collection = await getServersCollection();
    const server = (await collection.findOne({
      githubUrl,
      status: "approved",
    })) as MCPServerDocument | null;

    return server ? this.convertToPublicServer(server) : null;
  }

  async addServerFromGitHub(
    serverData: Partial<MCPServerDocument>
  ): Promise<MCPServer> {
    const collection = await getServersCollection();

    // Ensure required fields are present
    if (!serverData.id || !serverData.name || !serverData.githubUrl) {
      throw new Error("Missing required fields for GitHub server");
    }

    // Check for duplicates again (safety check)
    const existing = await collection.findOne({
      $or: [{ id: serverData.id }, { githubUrl: serverData.githubUrl }],
    });

    if (existing) {
      throw new Error("Server with this ID or GitHub URL already exists");
    }

    const result = await collection.insertOne({
      ...serverData,
      _id: new ObjectId(),
    } as MCPServerDocument);

    const insertedServer = (await collection.findOne({
      _id: result.insertedId,
    })) as MCPServerDocument;

    if (!insertedServer) {
      throw new Error("Failed to retrieve inserted server");
    }

    // Record analytics for the new server
    await this.recordAnalytics(insertedServer.id, "view");

    return this.convertToPublicServer(insertedServer);
  }

  private convertToPublicServer(doc: MCPServerDocument): MCPServer {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, ...server } = doc;
    return server;
  }
}

export const serverService = new ServerService();
