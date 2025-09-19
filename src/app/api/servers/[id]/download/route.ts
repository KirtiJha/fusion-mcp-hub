import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await serverService.incrementDownloadCount(resolvedParams.id);

    return NextResponse.json({
      success: true,
      message: "Download recorded",
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to record download" },
      { status: 500 }
    );
  }
}
