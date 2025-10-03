import { NextRequest, NextResponse } from "next/server";
import { workflowAnalysisService } from "@/services/workflowAnalysisService";
import { mcpServers } from "@/data/mcpServers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { description } = body;

    if (!description || typeof description !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "Description must be provided as a string",
        },
        { status: 400 }
      );
    }

    if (description.trim().length < 10) {
      return NextResponse.json(
        {
          success: false,
          error: "Description must be at least 10 characters long",
        },
        { status: 400 }
      );
    }

    // Analyze the intent using AI (falls back to pattern matching if WatsonX not configured)
    const intent = await workflowAnalysisService.analyzeIntentWithAI(
      description
    );

    // Get tool recommendations
    const recommendations = await workflowAnalysisService.recommendTools(
      intent,
      mcpServers
    );

    // Generate complete workflow
    const workflow = workflowAnalysisService.generateWorkflow(
      intent,
      recommendations
    );

    // Validate the workflow
    const validation = workflowAnalysisService.validateWorkflow(workflow);

    return NextResponse.json({
      success: true,
      data: {
        intent,
        recommendations,
        workflow,
        validation,
        metadata: {
          analyzedAt: new Date().toISOString(),
          confidence:
            recommendations.length > 0 ? recommendations[0].confidence : 0,
          serversScanned: mcpServers.length,
          matchedServers: recommendations.length,
        },
      },
    });
  } catch (error) {
    console.error("Error analyzing workflow intent:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to analyze workflow intent",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
