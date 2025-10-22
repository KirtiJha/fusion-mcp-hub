import { NextRequest, NextResponse } from "next/server";
import { workflowAnalysisService } from "@/services/workflowAnalysisService";
import { serverService } from "@/services/server-service";
import { auth } from "@/auth";

export async function POST(request: NextRequest) {
  try {
    // Get user session for LLM configuration
    const session = await auth();
    const userId = session?.user?.id;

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

    // Fetch all servers from MongoDB
    const { servers } = await serverService.getAllServers({ limit: 100 });

    // Analyze the intent using AI (falls back to pattern matching if no LLM configured)
    const intent = await workflowAnalysisService.analyzeIntentWithAI(
      description,
      userId
    );

    // Get tool recommendations
    const recommendations = await workflowAnalysisService.recommendTools(
      intent,
      servers,
      userId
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
          serversScanned: servers.length,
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
