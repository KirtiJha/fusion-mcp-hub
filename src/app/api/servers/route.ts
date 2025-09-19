import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";
import { ServerFilters } from "@/types/community";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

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

    return NextResponse.json({
      success: true,
      data: result.servers,
      pagination: result.pagination,
      count: result.servers.length,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch servers" },
      { status: 500 }
    );
  }
}
