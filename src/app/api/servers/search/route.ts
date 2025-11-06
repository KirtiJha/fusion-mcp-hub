import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const searchTerm = searchParams.get("q");
    const limit = parseInt(searchParams.get("limit") || "20");

    if (!searchTerm) {
      return NextResponse.json(
        { success: false, error: "Search term required" },
        { status: 400 }
      );
    }

    const results = await serverService.searchServers(searchTerm, limit);

    return NextResponse.json({
      success: true,
      data: results,
      count: results.length,
    });
  } catch (error) {
    console.error("Search Error:", error);
    return NextResponse.json(
      { success: false, error: "Search failed" },
      { status: 500 }
    );
  }
}
