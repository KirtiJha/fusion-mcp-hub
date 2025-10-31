import { ChatWatsonx } from "@langchain/community/chat_models/ibm";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { createAgent } from "langchain";
import { BaseMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import {
  AIModelConfig,
  Message,
  StreamChunk,
  PlaygroundServerConfig,
} from "@/types/playground";
import { MCPClientManager } from "./mcp-client";
import {
  createBrowserBridgeTool,
  extractBrowserToolRequest,
} from "./browser-tool-bridge";
import { browserToolResults } from "./browser-tool-results";

export class LangGraphChatAgent {
  private mcpManager: MCPClientManager;
  private modelConfig: AIModelConfig;
  private agent: ReturnType<typeof createAgent> | null = null;
  private serverConfigs: PlaygroundServerConfig[] = [];

  constructor(mcpManager: MCPClientManager, modelConfig: AIModelConfig) {
    this.mcpManager = mcpManager;
    this.modelConfig = modelConfig;
  }

  async setupTools(serverConfigs: PlaygroundServerConfig[]): Promise<void> {
    this.serverConfigs = serverConfigs;
    const tools: DynamicStructuredTool[] = [];

    console.log(
      "[LangGraphAgent] Setting up tools for",
      serverConfigs.length,
      "servers"
    );

    // Convert MCP tools to LangChain tools
    for (const serverConfig of serverConfigs) {
      if (!serverConfig.enabled) continue;

      // For client-side and proxy servers, create bridge tools
      // These tools won't execute on server - they'll signal browser to execute
      if (serverConfig.connectionMode !== "server-side") {
        console.log(
          `[LangGraphAgent] Creating bridge tools for ${serverConfig.server.name} (${serverConfig.connectionMode} mode)`
        );

        // Get tool definitions from server metadata
        const serverTools = serverConfig.server.tools || [];

        for (const toolDef of serverTools) {
          if (!serverConfig.selectedTools.includes(toolDef.name)) {
            continue;
          }

          // Build enhanced description with parameter hints
          let enhancedDescription = toolDef.description || `Execute ${toolDef.name}`;
          if (toolDef.parameters && toolDef.parameters.length > 0) {
            enhancedDescription += `\n\nParameters: ${toolDef.parameters.join(", ")}`;
          }

          // Create a bridge tool using DynamicStructuredTool format
          const bridgeTool = createBrowserBridgeTool(
            serverConfig,
            toolDef.name,
            enhancedDescription
          );

          // Use flexible schema since we don't have full inputSchema in database
          // The actual validation happens in the MCP server
          const langchainTool = new DynamicStructuredTool({
            name: bridgeTool.name,
            description: bridgeTool.description,
            schema: z.record(z.unknown()),
            func: bridgeTool.func,
          });

          tools.push(langchainTool);
          console.log(`[LangGraphAgent] Added bridge tool: ${bridgeTool.name}`);
        }

        continue; // Skip normal tool setup for non-server-side servers
      }

      // For server-side servers, create normal tools
      try {
        const mcpTools = await this.mcpManager.listTools(
          serverConfig.server.id
        );

        console.log(
          `[LangGraphAgent] Found ${mcpTools.length} tools for ${serverConfig.server.name}`
        );

        for (const mcpTool of mcpTools) {
          const toolDef = mcpTool as {
            name: string;
            description?: string;
            inputSchema?: {
              type: string;
              properties?: Record<string, unknown>;
              required?: string[];
            };
          };

          // Check if this tool is selected
          if (!serverConfig.selectedTools.includes(toolDef.name)) {
            continue;
          }

          const serverId = serverConfig.server.id;
          const toolName = toolDef.name;
          const serverName = serverConfig.server.name;

          // Convert JSON Schema to Zod schema
          const zodSchema = this.convertSchemaToZod(toolDef.inputSchema);

          // Create LangChain DynamicStructuredTool with prefixed name for consistency
          // This matches the bridge tool naming convention: serverId__toolName
          const langchainTool = new DynamicStructuredTool({
            name: `${serverId}__${toolName}`,
            description:
              toolDef.description ||
              `Execute ${toolDef.name} from ${serverName}`,
            schema: zodSchema as z.ZodObject<Record<string, z.ZodType>>,
            func: async (input: Record<string, unknown> | string) => {
              console.log(
                `[LangGraphAgent] Executing tool: ${toolName}`,
                input
              );
              try {
                // Handle case where input might be a JSON string
                let parsedInput = input;
                if (typeof input === "string") {
                  try {
                    parsedInput = JSON.parse(input);
                  } catch {
                    console.warn(
                      `[LangGraphAgent] Could not parse input as JSON, using as-is`
                    );
                  }
                }

                // Call MCP tool through the manager
                const result = await this.mcpManager.callTool(
                  serverId,
                  toolName,
                  parsedInput as Record<string, unknown>
                );
                // Return string result as expected by LangChain
                return JSON.stringify(result);
              } catch (error) {
                console.error(`[LangGraphAgent] Tool execution error:`, error);
                throw error;
              }
            },
          });

          tools.push(langchainTool);
        }
      } catch (error) {
        console.error(
          `[LangGraphAgent] Failed to setup tools for ${serverConfig.server.name}:`,
          error
        );
      }
    }

    console.log(`[LangGraphAgent] Created ${tools.length} LangChain tools`);

    // If no tools are available, add a dummy tool
    // WatsonX requires at least one tool in the tools array
    if (tools.length === 0) {
      console.log("[LangGraphAgent] No tools selected, adding dummy tool");
      const dummyTool = new DynamicStructuredTool({
        name: "no_tool_available",
        description: "No tools are currently available. This is a placeholder.",
        schema: z.object({
          message: z
            .string()
            .describe("A message indicating no tools are available"),
        }),
        func: async () => {
          return "No tools are currently available. Please select some MCP servers and tools to use them.";
        },
      });
      tools.push(dummyTool);
    }

    // Create ChatWatsonx model
    const model = this.createModel();

    // Create ReAct agent with the model and tools
    console.log(
      "[LangGraphAgent] Creating ReAct agent with",
      tools.length,
      "tools"
    );
    this.agent = createAgent({
      model: model,
      tools: tools,
    });

    console.log("[LangGraphAgent] Agent created successfully");
  }

  private createModel(): ChatWatsonx {
    if (this.modelConfig.provider === "watsonx") {
      console.log("[LangGraphAgent] Creating ChatWatsonx model:", {
        model: this.modelConfig.modelId,
        hasApiKey: !!this.modelConfig.apiKey,
        hasProjectId: !!this.modelConfig.projectId,
      });

      return new ChatWatsonx({
        model: this.modelConfig.modelId,
        watsonxAIAuthType: "iam",
        watsonxAIApikey: this.modelConfig.apiKey!,
        serviceUrl:
          this.modelConfig.endpoint || "https://us-south.ml.cloud.ibm.com",
        projectId: this.modelConfig.projectId!,
        version: "2023-05-29",
        maxTokens: this.modelConfig.maxTokens || 4096,
        temperature: this.modelConfig.temperature || 0.7,
        topP: this.modelConfig.topP || 0.9,
      });
    }

    throw new Error(`Unsupported provider: ${this.modelConfig.provider}`);
  }

  async *streamChat(messages: Message[]): AsyncGenerator<StreamChunk> {
    if (!this.agent) {
      yield {
        type: "error",
        error: "Agent not initialized. Call setupTools first.",
      };
      return;
    }

    try {
      // Get the last user message
      const lastUserMessage = messages.filter((m) => m.role === "user").pop();
      if (!lastUserMessage) {
        yield {
          type: "error",
          error: "No user message found",
        };
        return;
      }

      console.log(
        "[LangGraphAgent] Starting stream for message:",
        lastUserMessage.content.substring(0, 100)
      );

      // Convert messages to LangChain format
      const langchainMessages: BaseMessage[] = messages.map((msg) => {
        if (msg.role === "user") {
          return new HumanMessage(msg.content);
        } else {
          return new AIMessage(msg.content);
        }
      });

      // Stream the agent response
      const stream = await this.agent.stream(
        {
          messages: langchainMessages,
        },
        {
          streamMode: "values",
          recursionLimit: 50, // Increase from default 25 to handle complex workflows
        }
      );

      console.log("[LangGraphAgent] Stream started");

      // Process stream events
      for await (const event of stream) {
        console.log("[LangGraphAgent] Received event:", Object.keys(event));

        if (event.messages && event.messages.length > 0) {
          const lastMessage = event.messages[event.messages.length - 1];

          // Handle AI message chunks
          if (lastMessage._getType() === "ai") {
            const aiMsg = lastMessage as AIMessage;

            // Yield text content
            if (aiMsg.content && typeof aiMsg.content === "string") {
              yield {
                type: "text",
                content: aiMsg.content,
              };
            }

            // Handle tool calls
            if (aiMsg.tool_calls && aiMsg.tool_calls.length > 0) {
              for (const toolCall of aiMsg.tool_calls) {
                const serverInfo = this.getServerInfoForTool(toolCall.name);

                yield {
                  type: "tool_call",
                  toolCall: {
                    id: toolCall.id || `call_${Date.now()}`,
                    toolName: toolCall.name,
                    serverName: serverInfo.serverName,
                    serverId: serverInfo.serverId,
                    arguments: toolCall.args,
                    timestamp: Date.now(),
                    status: "running",
                  },
                };
              }
            }
          }

          // Handle tool messages (tool results)
          if (lastMessage._getType() === "tool") {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const toolMsg = lastMessage as any;
            const content = toolMsg.content;

            // Debug log to see what the agent is receiving
            console.log("[LangGraphAgent] Tool message content type:", typeof content);
            console.log("[LangGraphAgent] Tool message content length:", 
              typeof content === "string" ? content.length : 
              Array.isArray(content) ? content.length : "N/A"
            );
            console.log("[LangGraphAgent] Tool message preview:", 
              typeof content === "string" ? content.substring(0, 200) :
              Array.isArray(content) ? JSON.stringify(content[0]).substring(0, 200) :
              JSON.stringify(content).substring(0, 200)
            );

            // Check if this is a browser tool request
            if (
              typeof content === "string" &&
              content.includes("__BROWSER_TOOL_REQUEST__")
            ) {
              // Extract and yield browser tool request
              const request = extractBrowserToolRequest(content);

              if (request) {
                console.log(
                  "[LangGraphAgent] Browser tool request detected:",
                  request
                );
                yield {
                  type: "browser_tool_request",
                  browserToolRequest: request,
                };
                
                // 🔥 KEY FIX: Wait for the browser to execute and POST the result back
                console.log(`[LangGraphAgent] Waiting for browser result for ${request.requestId}...`);
                try {
                  const actualResult = await browserToolResults.waitForResult(request.requestId, 30000);
                  console.log(`[LangGraphAgent] Received browser result:`, actualResult);
                  
                  // Extract text from MCP result format
                  let resultText = "";
                  if (Array.isArray(actualResult)) {
                    resultText = actualResult
                      .map((item: { text?: string; type?: string }) => item.text || "")
                      .filter(Boolean)
                      .join("\n");
                  } else if (typeof actualResult === "string") {
                    resultText = actualResult;
                  } else {
                    resultText = JSON.stringify(actualResult);
                  }
                  
                  console.log(`[LangGraphAgent] Extracted result text (${resultText.length} chars)`);
                  
                  // Yield the actual result as a tool message
                  yield {
                    type: "tool_result",
                    toolResult: {
                      toolCallId: request.requestId,
                      result: resultText,
                    },
                  };
                } catch (waitError) {
                  console.error(`[LangGraphAgent] Timeout waiting for browser result:`, waitError);
                  yield {
                    type: "tool_result",
                    toolResult: {
                      toolCallId: request.requestId,
                      result: null,
                      error: `Timeout: Browser tool execution did not complete within 30 seconds`,
                    },
                  };
                }
                
                // Don't yield the marker as tool result
                continue;
              }
            }

            yield {
              type: "tool_result",
              toolResult: {
                toolCallId: toolMsg.tool_call_id || "",
                result: content,
                error: undefined,
              },
            };
          }
        }
      }

      yield { type: "done" };
    } catch (error) {
      console.error("[LangGraphAgent] Stream error:", error);
      yield {
        type: "error",
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  private getServerInfoForTool(toolName: string): {
    serverName: string;
    serverId: string;
  } {
    // Handle prefixed tool names: serverId__toolName
    const parts = toolName.split("__");
    if (parts.length === 2) {
      const serverId = parts[0];
      const serverConfig = this.serverConfigs.find(
        (config) => config.server.id === serverId
      );
      if (serverConfig) {
        return {
          serverName: serverConfig.server.name,
          serverId: serverConfig.server.id,
        };
      }
    }

    // Fallback: search by unprefixed tool name (backward compatibility)
    for (const serverConfig of this.serverConfigs) {
      if (serverConfig.selectedTools.includes(toolName)) {
        return {
          serverName: serverConfig.server.name,
          serverId: serverConfig.server.id,
        };
      }
    }
    return { serverName: "Unknown", serverId: "unknown" };
  }

  private convertSchemaToZod(inputSchema?: {
    type: string;
    properties?: Record<string, unknown>;
    required?: string[];
  }): z.ZodObject<Record<string, z.ZodType>> {
    if (!inputSchema || !inputSchema.properties) {
      return z.object({});
    }

    const zodFields: Record<string, z.ZodType> = {};
    const required = inputSchema.required || [];

    for (const [key, value] of Object.entries(inputSchema.properties)) {
      const propSchema = value as { type?: string; description?: string };
      let zodType: z.ZodType = z.string();

      switch (propSchema.type) {
        case "string":
          zodType = z.string();
          break;
        case "number":
        case "integer":
          zodType = z.number();
          break;
        case "boolean":
          zodType = z.boolean();
          break;
        case "array":
          zodType = z.array(z.unknown());
          break;
        case "object":
          zodType = z.record(z.unknown());
          break;
        default:
          zodType = z.unknown();
      }

      if (propSchema.description) {
        zodType = zodType.describe(propSchema.description);
      }

      if (!required.includes(key)) {
        zodType = zodType.optional();
      }

      zodFields[key] = zodType;
    }

    return z.object(zodFields);
  }
}
