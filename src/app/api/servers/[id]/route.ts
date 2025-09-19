import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const server = await serverService.getServerById(resolvedParams.id);

    if (!server) {
      return NextResponse.json(
        { success: false, error: "Server not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: server,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch server" },
      { status: 500 }
    );
  }
}
