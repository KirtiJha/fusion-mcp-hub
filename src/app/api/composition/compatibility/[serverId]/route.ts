import { NextRequest, NextResponse } from "next/server";
import { compositionService } from "@/services/compositionService";
import { mcpServers } from "@/data/mcpServers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ serverId: string }> }
) {
  try {
    const { serverId } = await params;
    const compatibility = await compositionService.getServerCompatibility(
      serverId,
      mcpServers
    );

    return NextResponse.json({
      success: true,
      data: compatibility,
    });
  } catch (error) {
    console.error("Error fetching server compatibility:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch server compatibility",
      },
      { status: 500 }
    );
  }
}
