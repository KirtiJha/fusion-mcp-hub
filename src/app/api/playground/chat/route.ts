import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { LangGraphChatAgent } from "@/lib/playground/langgraph-agent";
import { MCPClientManager } from "@/lib/playground/mcp-client";
import {
  AIModelConfig,
  PlaygroundServerConfig,
  Message,
} from "@/types/playground";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      messages,
      serverConfigs,
      modelConfig,
    }: {
      messages: Message[];
      serverConfigs: PlaygroundServerConfig[];
      modelConfig: AIModelConfig;
    } = body;

    // Validate inputs
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages are required" },
        { status: 400 }
      );
    }

    if (!modelConfig || !modelConfig.modelId) {
      return NextResponse.json(
        { error: "Model configuration is required" },
        { status: 400 }
      );
    }

    // Merge environment variables with model config for server-side execution
    const enrichedModelConfig: AIModelConfig = {
      ...modelConfig,
    };

    // For WatsonX, ensure API key and project ID are set from environment if not provided
    if (modelConfig.provider === "watsonx") {
      enrichedModelConfig.apiKey = modelConfig.apiKey || process.env.WATSONX_API_KEY;
      enrichedModelConfig.projectId = modelConfig.projectId || process.env.WATSONX_PROJECT_ID;
      enrichedModelConfig.endpoint = modelConfig.endpoint || process.env.WATSONX_ENDPOINT;
      
      console.log("[Playground API] WatsonX Config:", {
        hasApiKey: !!enrichedModelConfig.apiKey,
        hasProjectId: !!enrichedModelConfig.projectId,
        endpoint: enrichedModelConfig.endpoint,
        modelId: enrichedModelConfig.modelId,
      });
    } else if (modelConfig.provider === "openai") {
      enrichedModelConfig.apiKey = modelConfig.apiKey || process.env.OPENAI_API_KEY;
      enrichedModelConfig.endpoint = modelConfig.endpoint || process.env.OPENAI_BASE_URL;
    } else if (modelConfig.provider === "anthropic") {
      enrichedModelConfig.apiKey = modelConfig.apiKey || process.env.ANTHROPIC_API_KEY;
      enrichedModelConfig.endpoint = modelConfig.endpoint || process.env.ANTHROPIC_BASE_URL;
    }

    // Create streaming response
    const stream = new ReadableStream({
      async start(controller) {
        const mcpManager = new MCPClientManager();
        const chatAgent = new LangGraphChatAgent(mcpManager, enrichedModelConfig);

        try {
          // Connect to MCP servers (only server-side connections)
          // Client-side and proxy connections are handled by the browser
          for (const serverConfig of serverConfigs) {
            if (serverConfig.enabled) {
              // Skip non-server-side connections - they run in the browser
              if (serverConfig.connectionMode !== "server-side") {
                console.log(
                  `[API] ⏭️  Skipping ${serverConfig.server.name}: ${serverConfig.connectionMode} mode (handled by browser)`
                );
                continue;
              }

              try {
                console.log(`[API] Connecting to server: ${serverConfig.server.name}`);
                await mcpManager.connectServer(serverConfig);
                console.log(`[API] ✅ Successfully connected to: ${serverConfig.server.name}`);
              } catch (error) {
                console.error(
                  `[API] ❌ Failed to connect to server ${serverConfig.server.name}:`,
                  error
                );
                // Send error but continue with other servers
                const errorChunk =
                  JSON.stringify({
                    type: "error",
                    error: `Failed to connect to ${serverConfig.server.name}: ${
                      error instanceof Error ? error.message : String(error)
                    }`,
                  }) + "\n";
                controller.enqueue(new TextEncoder().encode(errorChunk));
              }
            }
          }

          // Setup tools from connected servers
          await chatAgent.setupTools(serverConfigs);

          // Stream chat responses
          for await (const chunk of chatAgent.streamChat(messages)) {
            const data = JSON.stringify(chunk) + "\n";
            controller.enqueue(new TextEncoder().encode(data));
          }

          // Cleanup
          await mcpManager.disconnectAll();
          controller.close();
        } catch (error) {
          console.error("Streaming error:", error);
          const errorChunk =
            JSON.stringify({
              type: "error",
              error: error instanceof Error ? error.message : String(error),
            }) + "\n";
          controller.enqueue(new TextEncoder().encode(errorChunk));
          await mcpManager.disconnectAll();
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
