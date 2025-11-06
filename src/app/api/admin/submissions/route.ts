import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = parseInt(searchParams.get("skip") || "0");

    const result = await serverService.getAllSubmissions({
      status: status as
        | "pending"
        | "approved"
        | "rejected"
        | "needs_changes"
        | undefined,
      limit,
      skip,
    });

    return NextResponse.json({
      success: true,
      data: result.submissions,
      pagination: result.pagination,
      count: result.submissions.length,
    });
  } catch (error) {
    console.error("Admin API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch submissions" },
      { status: 500 }
    );
  }
}
