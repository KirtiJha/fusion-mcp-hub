import { NextRequest, NextResponse } from "next/server";
import { compositionService } from "@/services/compositionService";
import { mcpServers } from "@/data/mcpServers";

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

    const analysis = await compositionService.analyzeCompatibility(
      serverIds,
      mcpServers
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
