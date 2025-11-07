import { NextRequest, NextResponse } from "next/server";
import { workflowAnalysisService } from "@/services/workflowAnalysisService";
import { serverService } from "@/services/server-service";

/**
 * POST /api/workflow/analyze
 * 
 * Analyzes a natural language workflow description and recommends
 * the optimal set of MCP servers and tools using the advanced
 * multi-stage recommendation system.
 * 
 * Request Body:
 * - workflowDescription: string (required) - Natural language workflow description
 * - serverIds: string[] (optional) - Specific server IDs to consider, or all if not provided
 * - useAdvanced: boolean (optional) - Use advanced recommendation (default: true)
 * 
 * Response:
 * - recommendations: ToolRecommendation[] - Recommended servers with tools and scores
 * - workflowSteps: ExecutionStep[] - Ordered workflow execution steps (if advanced)
 * - metadata: { complexity, taskCount, patternsMatched, etc. }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      workflowDescription, 
      serverIds, 
      useAdvanced = true 
    } = body;

    // Validate input
    if (!workflowDescription || typeof workflowDescription !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "workflowDescription must be provided as a string",
        },
        { status: 400 }
      );
    }

    if (workflowDescription.trim().length < 10) {
      return NextResponse.json(
        {
          success: false,
          error: "workflowDescription must be at least 10 characters",
        },
        { status: 400 }
      );
    }

    // Fetch servers from MongoDB
    let availableServers;
    if (serverIds && Array.isArray(serverIds) && serverIds.length > 0) {
      // Fetch specific servers
      const fetchedServers = await Promise.all(
        serverIds.map(async (id) => {
          try {
            return await serverService.getServerById(id);
          } catch (error) {
            console.warn(`Server ${id} not found:`, error);
            return null;
          }
        })
      );
      availableServers = fetchedServers.filter(s => s !== null);
    } else {
      // Fetch all servers
      const result = await serverService.getAllServers({ limit: 100 });
      availableServers = result.servers;
    }

    if (availableServers.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No servers available for analysis",
        },
        { status: 404 }
      );
    }

    console.log(`[API] Analyzing workflow with ${availableServers.length} servers`);
    console.log(`[API] Using ${useAdvanced ? 'ADVANCED' : 'BASIC'} recommendation system`);

    // Parse workflow intent (use pattern matching)
    const intent = workflowAnalysisService.analyzeIntent(workflowDescription);

    // Get recommendations using advanced or basic system
    let recommendations;
    let workflowGraph = null;
    let matchedPatterns = null;

    if (useAdvanced) {
      // Use new advanced multi-stage recommendation system
      recommendations = await workflowAnalysisService.recommendToolsAdvanced(
        intent,
        availableServers
      );

      // Get additional metadata (workflow graph and patterns) for explainability
      try {
        const { workflowGraphService } = await import("@/services/workflowGraphService");
        const { toolCompatibilityService } = await import("@/services/toolCompatibilityService");
        
        workflowGraph = await workflowGraphService.decomposeWorkflow(workflowDescription);
        matchedPatterns = await toolCompatibilityService.matchWorkflowPatterns(workflowGraph.tasks);
      } catch (error) {
        console.warn("[API] Failed to get metadata:", error);
      }
    } else {
      // Use old basic recommendation system
      recommendations = await workflowAnalysisService.recommendTools(
        intent,
        availableServers
      );
    }

    // Generate workflow with execution steps
    const generatedWorkflow = workflowAnalysisService.generateWorkflow(
      intent,
      recommendations
    );

    // Build response metadata
    const metadata = {
      algorithm: useAdvanced ? 'advanced-multi-stage' : 'basic-hybrid',
      serversAnalyzed: availableServers.length,
      serversRecommended: recommendations.length,
      totalToolsRecommended: recommendations.reduce((sum, r) => sum + r.tools.length, 0),
      workflowComplexity: intent.complexity,
      estimatedSteps: intent.estimatedSteps,
      parsedActions: intent.parsedActions,
      detectedEntities: intent.detectedEntities,
      // Advanced-only metadata
      ...(useAdvanced && workflowGraph && {
        taskCount: workflowGraph.tasks.length,
        graphComplexity: workflowGraph.complexity,
        parallelTasks: workflowGraph.parallelizableSteps,
        criticalPathLength: workflowGraph.criticalPath.length,
        patternsMatched: matchedPatterns?.length || 0,
        topPatterns: matchedPatterns?.slice(0, 3).map(p => ({
          name: p.pattern.name,
          similarity: Math.round(p.similarity * 100),
          successRate: Math.round(p.pattern.successRate * 100)
        })) || []
      })
    };

    return NextResponse.json({
      success: true,
      data: {
        recommendations,
        workflowSteps: generatedWorkflow.steps,
        metadata,
        // Include full graph and patterns for debugging/visualization
        ...(useAdvanced && {
          workflowGraph,
          matchedPatterns: matchedPatterns?.slice(0, 5)
        })
      },
    });

  } catch (error) {
    console.error("Error analyzing workflow:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to analyze workflow",
        details: process.env.NODE_ENV === 'development' ? String(error) : undefined
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/workflow/analyze
 * 
 * Returns information about the workflow analysis API
 */
export async function GET() {
  return NextResponse.json({
    success: true,
    info: {
      endpoint: "/api/workflow/analyze",
      method: "POST",
      description: "Analyzes workflow descriptions and recommends MCP servers and tools",
      version: "2.0",
      algorithms: {
        basic: "Hybrid vector search + pattern matching (70/30 split)",
        advanced: "5-stage pipeline: Graph decomposition → Pattern matching → Task-specific retrieval → Compatibility boosting → LLM validation"
      },
      parameters: {
        workflowDescription: {
          type: "string",
          required: true,
          description: "Natural language workflow description",
          example: "Analyze code changes, run tests, and generate updated documentation"
        },
        serverIds: {
          type: "string[]",
          required: false,
          description: "Specific server IDs to analyze (all servers if omitted)"
        },
        useAdvanced: {
          type: "boolean",
          required: false,
          default: true,
          description: "Use advanced multi-stage recommendation system"
        }
      },
      response: {
        recommendations: "Array of recommended servers with tools and scores",
        workflowSteps: "Ordered execution steps with dependencies",
        metadata: "Analysis metadata (complexity, patterns, etc.)"
      }
    }
  });
}
