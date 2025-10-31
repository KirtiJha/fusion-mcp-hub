/**
 * Proxy-based Agent Chat Endpoint
 * 
 * Sends agent execution request to the proxy server,
 * which runs the entire ReAct agent loop with direct MCP server access.
 */

import { NextRequest } from "next/server";
import { auth } from "@/auth";
import type { PlaygroundServerConfig } from "@/types/playground";

// Configure route to use Node.js runtime (not Edge)
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ProxyAgentRequest {
  messages: Array<{ role: string; content: string }>;
  servers: Array<{
    serverId: string;
    serverName: string;
    command?: string;
    args?: string[];
    env?: Record<string, string>;
    useMcpJson?: boolean;
    mcpConfigKey?: string;
    selectedTools: string[];
  }>;
  modelConfig: {
    provider: "openai" | "anthropic" | "watsonx";
    modelId: string;
    apiKey?: string;
    projectId?: string;
    endpoint?: string;
    temperature?: number;
    maxTokens?: number;
  };
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { messages, connections, modelConfig } = body;

    console.log("[ProxyAgentChat] Request body:", {
      messagesCount: messages?.length,
      connectionsCount: connections?.length,
      hasModelConfig: !!modelConfig,
    });

    if (!messages || !Array.isArray(messages)) {
      console.error("[ProxyAgentChat] Invalid messages:", messages);
      return new Response(
        JSON.stringify({ error: "Invalid request: messages required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!connections || !Array.isArray(connections)) {
      console.error("[ProxyAgentChat] Invalid connections:", connections);
      return new Response(
        JSON.stringify({ error: "Invalid request: connections required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    if (!modelConfig) {
      console.error("[ProxyAgentChat] Missing modelConfig");
      return new Response(
        JSON.stringify({ error: "Invalid request: modelConfig required" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Get proxy WebSocket URL from environment
    const proxyWsUrl =
      process.env.NEXT_PUBLIC_MCP_PROXY_WS_URL || "ws://localhost:8080";

    console.log("[ProxyAgentChat] Connecting to proxy:", proxyWsUrl);

    // Convert connections to server configs for proxy
    // For proxy mode, the proxy will read from the user's mcp.json file
    // We only need enabled servers, not connected ones (proxy will connect them)
    const serverConfigs = connections
      .filter((conn: PlaygroundServerConfig) => conn.enabled)
      .map((conn: PlaygroundServerConfig) => {
        const server = conn.server;
        return {
          serverId: server.id || server.name,
          serverName: server.name,
          useMcpJson: true, // Tell proxy to read from mcp.json
          mcpConfigKey: server.name, // Use server name as key in mcp.json
          selectedTools: conn.selectedTools || [],
        };
      });

    console.log("[ProxyAgentChat] Server configs:", {
      total: connections.length,
      enabled: connections.filter((c: PlaygroundServerConfig) => c.enabled).length,
      connected: connections.filter((c: PlaygroundServerConfig) => c.connectionStatus === "connected").length,
      final: serverConfigs.length,
    });

    if (serverConfigs.length === 0) {
      return new Response(
        JSON.stringify({ 
          error: "No enabled servers available. Please add and enable servers in the playground.",
          details: {
            totalServers: connections.length,
            enabledServers: connections.filter((c: PlaygroundServerConfig) => c.enabled).length,
            connectedServers: connections.filter((c: PlaygroundServerConfig) => c.connectionStatus === "connected").length,
          }
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Populate model credentials from environment if not provided
    let finalModelConfig = { ...modelConfig };
    
    if (modelConfig.provider === "watsonx") {
      finalModelConfig = {
        ...modelConfig,
        apiKey: modelConfig.apiKey || process.env.WATSONX_API_KEY,
        projectId: modelConfig.projectId || process.env.WATSONX_PROJECT_ID,
        endpoint: modelConfig.endpoint || process.env.WATSONX_URL || "https://us-south.ml.cloud.ibm.com",
      };
    } else if (modelConfig.provider === "openai") {
      finalModelConfig = {
        ...modelConfig,
        apiKey: modelConfig.apiKey || process.env.OPENAI_API_KEY,
        endpoint: modelConfig.endpoint || process.env.OPENAI_BASE_URL,
      };
    } else if (modelConfig.provider === "anthropic") {
      finalModelConfig = {
        ...modelConfig,
        apiKey: modelConfig.apiKey || process.env.ANTHROPIC_API_KEY,
      };
    }

    console.log("[ProxyAgentChat] Model config:", {
      provider: finalModelConfig.provider,
      modelId: finalModelConfig.modelId,
      hasApiKey: !!finalModelConfig.apiKey,
      hasProjectId: !!finalModelConfig.projectId,
      endpoint: finalModelConfig.endpoint,
    });

    // Create agent request
    const agentRequest: ProxyAgentRequest = {
      messages,
      servers: serverConfigs,
      modelConfig: {
        provider: finalModelConfig.provider,
        modelId: finalModelConfig.modelId,
        apiKey: finalModelConfig.apiKey,
        projectId: finalModelConfig.projectId,
        endpoint: finalModelConfig.endpoint,
        temperature: finalModelConfig.temperature,
        maxTokens: finalModelConfig.maxTokens,
      },
    };

    console.log(
      `[ProxyAgentChat] Executing agent with ${serverConfigs.length} servers`
    );

    // Connect to proxy WebSocket
    const ws = await connectToProxy(proxyWsUrl);

    // Set up streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        let isClosed = false;
        
        const safeClose = () => {
          if (!isClosed) {
            isClosed = true;
            try {
              controller.close();
            } catch (error) {
              // Ignore errors when closing already-closed controller
            }
          }
        };

        try {
          // Send agent execution request
          const requestId = `agent_${Date.now()}`;
          ws.send(
            JSON.stringify({
              jsonrpc: "2.0",
              id: requestId,
              method: "agent/execute",
              params: agentRequest,
            })
          );

          // Handle messages
          ws.onmessage = (event: { data: string }) => {
            if (isClosed) return;
            
            try {
              const response = JSON.parse(event.data);

              if (response.id === requestId) {
                if (response.result) {
                  const { content, toolCalls, isDone } = response.result;

                  // Stream content chunks
                  if (content) {
                    controller.enqueue(
                      encoder.encode(
                        `data: ${JSON.stringify({ type: "content", content })}\n\n`
                      )
                    );
                  }

                  // Stream tool call updates
                  if (toolCalls && toolCalls.length > 0) {
                    controller.enqueue(
                      encoder.encode(
                        `data: ${JSON.stringify({ type: "tools", toolCalls })}\n\n`
                      )
                    );
                  }

                  // Close stream when done
                  if (isDone) {
                    controller.enqueue(
                      encoder.encode(
                        `data: ${JSON.stringify({ type: "done" })}\n\n`
                      )
                    );
                    ws.close();
                    safeClose();
                  }
                } else if (response.error) {
                  console.error("[ProxyAgentChat] Error:", response.error);
                  controller.enqueue(
                    encoder.encode(
                      `data: ${JSON.stringify({ type: "error", error: response.error.message })}\n\n`
                    )
                  );
                  ws.close();
                  safeClose();
                }
              }
            } catch {
              // Silently ignore parse errors on closed streams
            }
          };

          ws.onerror = (error: Error) => {
            if (!isClosed) {
              console.error("[ProxyAgentChat] WebSocket error:", error);
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "error", error: "WebSocket connection failed" })}\n\n`
                )
              );
              safeClose();
            }
          };

          ws.onclose = () => {
            if (!isClosed) {
              console.log("[ProxyAgentChat] WebSocket closed");
              safeClose();
            }
          };
        } catch (error) {
          console.error("[ProxyAgentChat] Stream error:", error);
          controller.error(error);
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
    console.error("[ProxyAgentChat] Error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

/**
 * Connect to proxy WebSocket
 */
async function connectToProxy(url: string): Promise<{
  send: (data: string) => void;
  onmessage: ((event: { data: string }) => void) | null;
  onerror: ((error: Error) => void) | null;
  onclose: (() => void) | null;
  close: () => void;
}> {
  // Note: In Node.js environment, we need to use ws package
  const WebSocket = (await import("ws")).default;

  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);

    ws.on("open", () => {
      console.log("[ProxyAgentChat] Connected to proxy");
      resolve(ws as never);
    });

    ws.on("error", (error) => {
      console.error("[ProxyAgentChat] Connection error:", error);
      reject(error);
    });

    // Timeout after 10 seconds
    setTimeout(() => {
      if (ws.readyState !== WebSocket.OPEN) {
        ws.close();
        reject(new Error("Proxy connection timeout"));
      }
    }, 10000);
  });
}
