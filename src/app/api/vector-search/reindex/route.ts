import { NextResponse } from "next/server";
import { vectorSearchService } from "@/services/vectorSearchService";
import connectDB from "@/lib/db/mongodb";
import { MCPServerDocument } from "@/types/community";

/**
 * POST /api/vector-search/reindex
 * Reindex all servers in the vector database
 */
export async function POST() {
  try {
    // Get all servers from MongoDB
    const db = await connectDB();
    const servers = await db
      .collection<MCPServerDocument>("mcp_servers")
      .find({})
      .toArray();

    console.log(`[VectorSearch] Reindexing ${servers.length} servers`);

    // Debug: Check if servers have tools
    const serversWithTools = servers.filter(s => s.tools && s.tools.length > 0);
    console.log(`[VectorSearch] ${serversWithTools.length} servers have tools`);
    if (serversWithTools.length > 0) {
      console.log(`[VectorSearch] Example: ${serversWithTools[0].name} has ${serversWithTools[0].tools.length} tools`);
      console.log(`[VectorSearch] First tool:`, JSON.stringify(serversWithTools[0].tools[0], null, 2));
    }

    // Index all servers
    await vectorSearchService.indexServers(
      servers.map((server) => ({
        id: server.id, // Use the string ID field, not the MongoDB _id
        name: server.name,
        description: server.description || "",
        category: server.category || "custom",
        tools: server.tools || [],
        features: server.features || [],
        useCases: server.useCases || [],
        setupInstructions: server.setupInstructions || [],
        tags: server.tags || [],
        version: server.version,
        language: server.language,
        icon: server.icon,
        color: server.color,
        status: server.status,
        submittedBy: server.submittedBy,
        submittedAt: server.submittedAt,
        downloadCount: server.downloadCount || 0,
        viewCount: server.viewCount || 0,
        ratingAvg: server.ratingAvg || 0,
        ratingCount: server.ratingCount || 0,
        lastUpdated: server.lastUpdated,
        author: server.author,
        githubUrl: server.githubUrl,
        npmPackage: server.npmPackage,
        license: server.license,
      }))
    );

    const stats = await vectorSearchService.getIndexStats();

    return NextResponse.json({
      success: true,
      message: `Reindexed ${servers.length} servers`,
      stats,
    });
  } catch (error) {
    console.error("[VectorSearch] Error reindexing:", error);
    return NextResponse.json(
      { error: "Failed to reindex vector database", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
