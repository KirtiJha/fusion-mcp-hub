# MCP Hub MongoDB Integration Plan

## 🎯 Leveraging Existing MongoDB Infrastructure

Based on the existing `isc-code-connect-ui-dev` MongoDB setup, we can seamlessly integrate community server management into the MCP Hub.

## 📊 Database Schema for MCP Hub

### Core Collections

```typescript
// Collection: mcp_servers
interface MCPServerDocument {
  _id: ObjectId;
  id: string; // Unique server identifier
  name: string; // Server name
  description: string; // Detailed description
  version: string; // Current version
  language: string; // Programming language
  category: string; // Server category
  icon: string; // Emoji icon
  color: string; // Tailwind color classes
  githubUrl?: string; // GitHub repository URL
  npmPackage?: string; // NPM package name
  defaultEndpoint?: string; // Default connection endpoint

  // Community fields
  status: "pending" | "approved" | "rejected" | "archived";
  submittedBy: string; // User ID who submitted
  submittedAt: Date;
  approvedBy?: string; // Admin who approved
  approvedAt?: Date;

  // Statistics
  downloadCount: number;
  viewCount: number;
  ratingAvg: number;
  ratingCount: number;
  lastUpdated: Date;

  // Server details
  tools: Tool[];
  features: string[];
  useCases: string[];
  setupInstructions: SetupStep[];

  // Metadata
  tags: string[];
  license?: string;
  author: {
    name: string;
    email?: string;
    githubUsername?: string;
  };
}

// Collection: server_submissions
interface ServerSubmissionDocument {
  _id: ObjectId;
  submissionId: string;
  serverData: MCPServerDocument;
  submissionType: "ui" | "cli" | "api";
  status: "pending" | "approved" | "rejected" | "needs_changes";
  submittedBy: string;
  submittedAt: Date;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  validationResults: {
    schemaValid: boolean;
    githubAccessible: boolean;
    npmPackageExists: boolean;
    errors: string[];
    warnings: string[];
  };
}

// Collection: server_ratings
interface ServerRatingDocument {
  _id: ObjectId;
  serverId: string;
  userId: string;
  rating: number; // 1-5 stars
  comment?: string;
  helpful: number; // Helpful votes count
  createdAt: Date;
  updatedAt: Date;
}

// Collection: server_analytics
interface ServerAnalyticsDocument {
  _id: ObjectId;
  serverId: string;
  date: Date; // Daily aggregation
  views: number;
  downloads: number;
  testRuns: number;
  uniqueUsers: number;
  popularTools: { name: string; usage: number }[];
}

// Collection: server_categories
interface ServerCategoryDocument {
  _id: ObjectId;
  name: string;
  description: string;
  icon: string;
  color: string;
  serverCount: number;
  isActive: boolean;
}
```

## 🔧 Database Service Layer

### MongoDB Connection (Reusing Existing Setup)

```typescript
// src/lib/db/mcp-hub.ts
import { MongoClient, Db, Collection } from "mongodb";
import connectDB from "./mongodb";

class MCPHubDB {
  private db: Db | null = null;

  async connect(): Promise<Db> {
    if (!this.db) {
      this.db = await connectDB();
    }
    return this.db;
  }

  async getServersCollection(): Promise<Collection<MCPServerDocument>> {
    const db = await this.connect();
    return db.collection<MCPServerDocument>("mcp_servers");
  }

  async getSubmissionsCollection(): Promise<
    Collection<ServerSubmissionDocument>
  > {
    const db = await this.connect();
    return db.collection<ServerSubmissionDocument>("server_submissions");
  }

  async getRatingsCollection(): Promise<Collection<ServerRatingDocument>> {
    const db = await this.connect();
    return db.collection<ServerRatingDocument>("server_ratings");
  }

  async getAnalyticsCollection(): Promise<Collection<ServerAnalyticsDocument>> {
    const db = await this.connect();
    return db.collection<ServerAnalyticsDocument>("server_analytics");
  }

  async getCategoriesCollection(): Promise<Collection<ServerCategoryDocument>> {
    const db = await this.connect();
    return db.collection<ServerCategoryDocument>("server_categories");
  }
}

export const mcpHubDB = new MCPHubDB();
```

### Service Classes

```typescript
// src/services/server-service.ts
import { ObjectId } from "mongodb";
import { mcpHubDB } from "@/lib/db/mcp-hub";

export class ServerService {
  async getAllApprovedServers(filters?: {
    category?: string;
    language?: string;
    search?: string;
    sortBy?: "popularity" | "rating" | "recent" | "alphabetical";
    limit?: number;
    skip?: number;
  }) {
    const collection = await mcpHubDB.getServersCollection();

    let query: any = { status: "approved" };

    if (filters?.category) {
      query.category = filters.category;
    }

    if (filters?.language) {
      query.language = filters.language;
    }

    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: "i" } },
        { description: { $regex: filters.search, $options: "i" } },
        { tags: { $regex: filters.search, $options: "i" } },
      ];
    }

    let sort: any = {};
    switch (filters?.sortBy) {
      case "popularity":
        sort = { downloadCount: -1 };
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
        sort = { downloadCount: -1 };
    }

    return await collection
      .find(query)
      .sort(sort)
      .limit(filters?.limit || 50)
      .skip(filters?.skip || 0)
      .toArray();
  }

  async getServerById(id: string) {
    const collection = await mcpHubDB.getServersCollection();
    return await collection.findOne({ id, status: "approved" });
  }

  async submitServer(
    serverData: Partial<MCPServerDocument>,
    submittedBy: string,
    submissionType: "ui" | "cli" | "api"
  ) {
    const submissionsCollection = await mcpHubDB.getSubmissionsCollection();

    const submission: ServerSubmissionDocument = {
      _id: new ObjectId(),
      submissionId: `sub_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      serverData: serverData as MCPServerDocument,
      submissionType,
      status: "pending",
      submittedBy,
      submittedAt: new Date(),
      validationResults: await this.validateServer(serverData),
    };

    const result = await submissionsCollection.insertOne(submission);
    return { ...submission, _id: result.insertedId };
  }

  async validateServer(serverData: Partial<MCPServerDocument>) {
    const results = {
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

    // GitHub validation
    if (serverData.githubUrl) {
      try {
        const response = await fetch(
          `${serverData.githubUrl.replace(
            "github.com",
            "api.github.com/repos"
          )}`
        );
        results.githubAccessible = response.ok;
        if (!response.ok) {
          results.warnings.push("GitHub repository not accessible");
        }
      } catch (error) {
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
          results.warnings.push("NPM package not found");
        }
      } catch (error) {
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
    const ratingsCollection = await mcpHubDB.getRatingsCollection();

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

  private async updateServerRatingAverage(serverId: string) {
    const ratingsCollection = await mcpHubDB.getRatingsCollection();
    const serversCollection = await mcpHubDB.getServersCollection();

    const ratings = await ratingsCollection.find({ serverId }).toArray();
    const avgRating =
      ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

    await serversCollection.updateOne(
      { id: serverId },
      {
        $set: {
          ratingAvg: Math.round(avgRating * 100) / 100,
          ratingCount: ratings.length,
        },
      }
    );
  }

  async incrementDownloadCount(serverId: string) {
    const collection = await mcpHubDB.getServersCollection();
    await collection.updateOne(
      { id: serverId },
      { $inc: { downloadCount: 1 } }
    );
  }

  async recordAnalytics(
    serverId: string,
    action: "view" | "download" | "test",
    userId?: string
  ) {
    const analyticsCollection = await mcpHubDB.getAnalyticsCollection();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const update: any = {};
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
}

export const serverService = new ServerService();
```

## 🚀 API Routes Implementation

### Server Management APIs

```typescript
// src/app/api/servers/route.ts
import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";
import { auth } from "@/auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const filters = {
    category: searchParams.get("category") || undefined,
    language: searchParams.get("language") || undefined,
    search: searchParams.get("search") || undefined,
    sortBy: (searchParams.get("sortBy") as any) || "popularity",
    limit: parseInt(searchParams.get("limit") || "50"),
    skip: parseInt(searchParams.get("skip") || "0"),
  };

  try {
    const servers = await serverService.getAllApprovedServers(filters);
    return NextResponse.json({ success: true, data: servers });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch servers" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const serverData = await request.json();
    const submission = await serverService.submitServer(
      serverData,
      session.user.id!,
      "ui"
    );

    return NextResponse.json({
      success: true,
      data: submission,
      message: "Server submitted for review",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to submit server" },
      { status: 500 }
    );
  }
}
```

```typescript
// src/app/api/servers/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const server = await serverService.getServerById(params.id);

    if (!server) {
      return NextResponse.json(
        { success: false, error: "Server not found" },
        { status: 404 }
      );
    }

    // Record view analytics
    await serverService.recordAnalytics(params.id, "view");

    return NextResponse.json({ success: true, data: server });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch server" },
      { status: 500 }
    );
  }
}
```

```typescript
// src/app/api/servers/[id]/rate/route.ts
import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";
import { auth } from "@/auth";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const { rating, comment } = await request.json();

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    await serverService.rateServer(
      params.id,
      session.user.id!,
      rating,
      comment
    );

    return NextResponse.json({
      success: true,
      message: "Rating submitted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to submit rating" },
      { status: 500 }
    );
  }
}
```

## 🎨 UI Components for Community Features

### Server Submission Form

```typescript
// src/components/server-submission-form.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ServerFormData {
  name: string;
  description: string;
  version: string;
  language: string;
  category: string;
  icon: string;
  color: string;
  githubUrl: string;
  npmPackage: string;
  tags: string[];
  // ... other fields
}

export function ServerSubmissionForm() {
  const [formData, setFormData] = useState<ServerFormData>({
    name: "",
    description: "",
    version: "1.0.0",
    language: "TypeScript",
    category: "",
    icon: "🔧",
    color: "from-blue-500 to-indigo-600",
    githubUrl: "",
    npmPackage: "",
    tags: [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationResults, setValidationResults] = useState(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/servers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        router.push("/submissions/success");
      } else {
        // Handle validation errors
        setValidationResults(result.validationResults);
      }
    } catch (error) {
      console.error("Submission failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Auto-fill from GitHub repository
  const handleGitHubAutoFill = async () => {
    if (!formData.githubUrl) return;

    try {
      const repoPath = formData.githubUrl.replace("https://github.com/", "");
      const [owner, repo] = repoPath.split("/");

      // Fetch repository info
      const repoResponse = await fetch(
        `https://api.github.com/repos/${owner}/${repo}`
      );
      const repoData = await repoResponse.json();

      // Fetch package.json if available
      const packageResponse = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/package.json`
      );
      if (packageResponse.ok) {
        const packageData = await packageResponse.json();
        const packageJson = JSON.parse(atob(packageData.content));

        setFormData((prev) => ({
          ...prev,
          name: packageJson.name || repoData.name,
          description: packageJson.description || repoData.description,
          version: packageJson.version || "1.0.0",
          npmPackage: packageJson.name,
        }));
      }
    } catch (error) {
      console.error("Failed to auto-fill from GitHub:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Form fields implementation */}
      {/* GitHub auto-fill, validation feedback, etc. */}
    </form>
  );
}
```

## 🛠️ CLI Tool Implementation

### CLI Package Structure

```typescript
// cli/src/index.ts
#!/usr/bin/env node

import { Command } from 'commander';
import { submitCommand } from './commands/submit';
import { validateCommand } from './commands/validate';
import { loginCommand } from './commands/login';
import { statusCommand } from './commands/status';

const program = new Command();

program
  .name('@mcp-hub/cli')
  .description('CLI tool for submitting MCP servers to the community hub')
  .version('1.0.0');

program
  .command('login')
  .description('Authenticate with GitHub')
  .action(loginCommand);

program
  .command('submit')
  .description('Submit MCP server to the hub')
  .argument('[path]', 'Path to server directory or GitHub URL')
  .option('-g, --github <url>', 'Submit from GitHub repository')
  .option('-n, --name <name>', 'Override server name')
  .option('-d, --description <desc>', 'Override description')
  .action(submitCommand);

program
  .command('validate')
  .description('Validate MCP server configuration')
  .argument('<path>', 'Path to server directory')
  .action(validateCommand);

program
  .command('status')
  .description('Check submission status')
  .argument('<submissionId>', 'Submission ID to check')
  .action(statusCommand);

program.parse();
```

```typescript
// cli/src/commands/submit.ts
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { getAuthToken } from "../auth";
import { validateServerConfig } from "../validator";

export async function submitCommand(
  path?: string,
  options?: { github?: string; name?: string; description?: string }
) {
  const token = await getAuthToken();
  if (!token) {
    console.error("Please login first: mcp-hub login");
    process.exit(1);
  }

  let serverConfig;

  if (options?.github) {
    // Submit from GitHub repository
    serverConfig = await fetchFromGitHub(options.github);
  } else if (path) {
    // Submit from local directory
    const packagePath = join(path, "package.json");
    const mcpConfigPath = join(path, "mcp-config.json");

    if (!existsSync(packagePath)) {
      console.error("package.json not found in the specified directory");
      process.exit(1);
    }

    const packageJson = JSON.parse(readFileSync(packagePath, "utf8"));
    let mcpConfig = {};

    if (existsSync(mcpConfigPath)) {
      mcpConfig = JSON.parse(readFileSync(mcpConfigPath, "utf8"));
    }

    serverConfig = {
      name: options?.name || packageJson.name,
      description: options?.description || packageJson.description,
      version: packageJson.version,
      npmPackage: packageJson.name,
      ...mcpConfig,
    };
  } else {
    console.error("Please specify a path or GitHub URL");
    process.exit(1);
  }

  // Validate configuration
  const validationResults = await validateServerConfig(serverConfig);
  if (validationResults.errors.length > 0) {
    console.error("Validation failed:");
    validationResults.errors.forEach((error) => console.error(`  - ${error}`));
    process.exit(1);
  }

  // Submit to API
  try {
    const response = await fetch(
      `${process.env.MCP_HUB_API_URL}/api/cli/submit`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          serverData: serverConfig,
          submissionType: "cli",
        }),
      }
    );

    const result = await response.json();

    if (result.success) {
      console.log(`✅ Server submitted successfully!`);
      console.log(`📋 Submission ID: ${result.data.submissionId}`);
      console.log(
        `🔍 Check status: mcp-hub status ${result.data.submissionId}`
      );
    } else {
      console.error(`❌ Submission failed: ${result.error}`);
    }
  } catch (error) {
    console.error(`❌ Network error: ${error.message}`);
  }
}
```

## 🔐 Authentication Integration

Leverage the existing NextAuth setup for seamless authentication:

```typescript
// src/lib/auth-utils.ts
import { auth } from "@/auth";
import { headers } from "next/headers";

export async function requireAuth() {
  const session = await auth();

  if (!session?.user) {
    throw new Error("Authentication required");
  }

  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();

  // Check if user has admin role (implement based on your user schema)
  if (!session.user.role?.includes("admin")) {
    throw new Error("Admin access required");
  }

  return session;
}

export function validateApiKey(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Invalid API key format");
  }

  const token = authHeader.substring(7);
  // Validate JWT token for CLI access
  // Implementation depends on your JWT strategy

  return token;
}
```

This implementation leverages your existing MongoDB setup and provides a solid foundation for community-driven MCP server management. The system is designed to scale and can be deployed alongside your current infrastructure.
