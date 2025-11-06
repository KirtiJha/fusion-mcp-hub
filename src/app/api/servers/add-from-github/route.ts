import { NextRequest, NextResponse } from "next/server";
import { GitHubParserService } from "@/services/github-parser-service";
import { serverService } from "@/services/server-service";
import { ObjectId } from "mongodb";

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { githubUrl } = await request.json();

    // Validate input
    if (!githubUrl || typeof githubUrl !== "string") {
      return NextResponse.json(
        { success: false, error: "GitHub URL is required" },
        { status: 400 }
      );
    }

    // Parse and validate GitHub URL
    const repoInfo = GitHubParserService.parseGitHubUrl(githubUrl);
    if (!repoInfo) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid GitHub URL format. Please use:\n- https://github.com/owner/repo\n- https://github.com/owner/repo/tree/main/path/to/package (for monorepos)",
        },
        { status: 400 }
      );
    }

    // Check if server already exists
    const existingServer = await serverService.getServerByGitHubUrl(githubUrl);
    if (existingServer) {
      return NextResponse.json(
        {
          success: false,
          error: "Server already exists in the database",
          serverId: existingServer.id,
        },
        { status: 409 }
      );
    }

    // Parse repository and extract server data
    const parseResult = await GitHubParserService.parseRepository(githubUrl);

    if (!parseResult.success || !parseResult.data) {
      return NextResponse.json(
        {
          success: false,
          error: parseResult.error || "Failed to parse repository",
          warnings: parseResult.warnings,
        },
        { status: 400 }
      );
    }

    // Prepare server data for database insertion
    const serverData = {
      // Core server data from GitHub parser
      id: parseResult.data.id,
      name: parseResult.data.name,
      description: parseResult.data.description,
      version: parseResult.data.version,
      language: parseResult.data.language,
      category: parseResult.data.category,
      features: parseResult.data.features || [],
      tools: parseResult.data.tools || [],
      setupInstructions: parseResult.data.setupInstructions || [],
      useCases: parseResult.data.useCases || [],
      githubUrl: parseResult.data.githubUrl,
      icon: parseResult.data.icon || "⚡",
      color: parseResult.data.color || "bg-blue-500",

      // Database-specific fields
      _id: new ObjectId(),
      status: "approved" as const,
      submittedBy: "system",
      submittedAt: new Date(),
      lastUpdated: new Date(),
      viewCount: 0,
      downloadCount: 0,
      ratingAvg: 0,
      ratingCount: 0,

      // Required fields for database
      hostingType: "local" as const,
      tags: [],
      author: {
        name: repoInfo.owner,
        githubUsername: repoInfo.owner,
      },

      // Additional metadata
      source: "github-import",
      importedAt: new Date(),
      repositoryInfo: {
        owner: repoInfo.owner,
        repo: repoInfo.repo,
        fullName: repoInfo.fullName,
      },
    };

    // Insert into database
    const insertedServer = await serverService.addServerFromGitHub(serverData);

    return NextResponse.json({
      success: true,
      data: {
        serverId: insertedServer.id,
        name: insertedServer.name,
        description: insertedServer.description,
        githubUrl: insertedServer.githubUrl,
        status: insertedServer.status,
      },
      message: "Server successfully added from GitHub repository",
      warnings: parseResult.warnings,
    });
  } catch (error) {
    console.error("Add Server Error:", error);

    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes("Repository not found")) {
        return NextResponse.json(
          { success: false, error: "Repository not found or not accessible" },
          { status: 404 }
        );
      }

      if (error.message.includes("rate limit")) {
        return NextResponse.json(
          {
            success: false,
            error: "GitHub API rate limit exceeded. Please try again later.",
          },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { success: false, error: "Failed to add server from GitHub repository" },
      { status: 500 }
    );
  }
}

// GET endpoint to validate a GitHub URL without adding it
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const githubUrl = searchParams.get("url");

    if (!githubUrl) {
      return NextResponse.json(
        { success: false, error: "GitHub URL parameter is required" },
        { status: 400 }
      );
    }

    // Parse repository
    const parseResult = await GitHubParserService.parseRepository(githubUrl);

    if (!parseResult.success) {
      return NextResponse.json({
        success: false,
        error: parseResult.error,
        warnings: parseResult.warnings,
      });
    }

    // Check if already exists
    const existingServer = await serverService.getServerByGitHubUrl(githubUrl);

    return NextResponse.json({
      success: true,
      isValid: true,
      alreadyExists: !!existingServer,
      existingServerId: existingServer?.id,
      previewData: {
        name: parseResult.data?.name,
        description: parseResult.data?.description,
        language: parseResult.data?.language,
        category: parseResult.data?.category,
        toolsCount: parseResult.data?.tools?.length || 0,
        featuresCount: parseResult.data?.features?.length || 0,
      },
      warnings: parseResult.warnings,
    });
  } catch (error) {
    console.error("Validation Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to validate GitHub repository" },
      { status: 500 }
    );
  }
}
