import { NextRequest, NextResponse } from "next/server";
import { compositionService } from "@/services/compositionService";
import { serverService } from "@/services/server-service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ serverId: string }> }
) {
  try {
    const { serverId } = await params;

    // Fetch all servers from MongoDB
    const { servers } = await serverService.getAllServers({ limit: 100 });

    const compatibility = await compositionService.getServerCompatibility(
      serverId,
      servers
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
