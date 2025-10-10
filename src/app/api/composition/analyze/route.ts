import { NextRequest, NextResponse } from "next/server";
import { compositionService } from "@/services/compositionService";
import { serverService } from "@/services/server-service";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { serverIds } = body;

    if (!serverIds || !Array.isArray(serverIds)) {
      return NextResponse.json(
        {
          success: false,
          error: "serverIds must be provided as an array",
        },
        { status: 400 }
      );
    }

    // Fetch all servers from MongoDB
    const { servers } = await serverService.getAllServers({ limit: 100 });

    const analysis = await compositionService.analyzeCompatibility(
      serverIds,
      servers
    );

    return NextResponse.json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error("Error analyzing compatibility:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to analyze server compatibility",
      },
      { status: 500 }
    );
  }
}
