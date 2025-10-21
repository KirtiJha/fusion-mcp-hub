import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";
import { ServerFilters } from "@/types/community";

// Enable caching for this route
export const revalidate = 300; // Revalidate every 5 minutes
export const dynamic = 'force-dynamic'; // Explicitly mark as dynamic to suppress warning

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const filters: ServerFilters = {
      category: searchParams.get("category") || undefined,
      language: searchParams.get("language") || undefined,
      search: searchParams.get("search") || undefined,
      sortBy:
        (searchParams.get("sortBy") as ServerFilters["sortBy"]) || "popularity",
      limit: parseInt(searchParams.get("limit") || "24"),
      skip: parseInt(searchParams.get("skip") || "0"),
    };

    const result = await serverService.getAllServers(filters);

    return NextResponse.json(
      {
        success: true,
        data: result.servers,
        pagination: result.pagination,
        count: result.servers.length,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch servers" },
      { status: 500 }
    );
  }
}
