import { NextResponse } from "next/server";
import { vectorSearchService } from "@/services/vectorSearchService";

/**
 * GET /api/vector-search
 * Get vector search index statistics
 */
export async function GET() {
  try {
    const stats = await vectorSearchService.getIndexStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("[VectorSearch] Error getting stats:", error);
    return NextResponse.json(
      { error: "Failed to get vector search stats", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
