import {
  Agent,
  Runner,
  tool,
  setDefaultOpenAIClient,
  setTracingDisabled,
  OpenAIChatCompletionsModel,
  ModelProvider,
  Model,
} from "@openai/agents";
import OpenAI from "openai";
import { z } from "zod";
import {
  AIModelConfig,
  Message,
  StreamChunk,
  PlaygroundServerConfig,
} from "@/types/playground";
import { MCPClientManager } from "./mcp-client";

/**
 * Custom ModelProvider for non-OpenAI providers like WatsonX
 * Uses OpenAIChatCompletionsModel instead of Responses API
 */
class CustomModelProvider implements ModelProvider {
  private client: OpenAI;
  private modelName: string;

  constructor(client: OpenAI, modelName: string) {
    this.client = client;
    this.modelName = modelName;
  }

  getModel(modelName?: string | undefined): Model {
    return new OpenAIChatCompletionsModel(
      this.client,
      modelName || this.modelName
    );
  }
}

export class ChatAgent {
  private mcpManager: MCPClientManager;
  private modelConfig: AIModelConfig;
  private agent: Agent | null = null;
  private serverConfigs: PlaygroundServerConfig[] = [];
  private customModelProvider: CustomModelProvider | null = null;

  constructor(mcpManager: MCPClientManager, modelConfig: AIModelConfig) {
    this.mcpManager = mcpManager;
    this.modelConfig = modelConfig;
  }

  async setupTools(serverConfigs: PlaygroundServerConfig[]): Promise<void> {
    this.serverConfigs = serverConfigs;
    const tools: ReturnType<typeof tool>[] = [];

    // IMPORTANT: Setup custom OpenAI client BEFORE creating the agent
    // This configures the SDK to use WatsonX or other custom providers
    this.setupCustomClient();

    // Convert MCP tools to OpenAI Agents SDK format
    for (const serverConfig of serverConfigs) {
      if (!serverConfig.enabled) continue;

      try {
        const mcpTools = await this.mcpManager.listTools(
          serverConfig.server.id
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

          // Create tool using the SDK's tool() helper
          const agentTool = tool({
            name: toolDef.name,
            description:
              toolDef.description ||
              `Execute ${toolDef.name} from ${serverName}`,
            parameters: this.convertSchemaToZod(
              toolDef.inputSchema
            ) as z.ZodObject<Record<string, z.ZodType>>,
            execute: async (input: unknown) => {
              // Call MCP tool through the manager
              const result = await this.mcpManager.callTool(
                serverId,
                toolName,
                input as Record<string, unknown>
              );
              // Return string result as expected by the SDK
              return JSON.stringify(result);
            },
          });

          tools.push(agentTool);
        }
      } catch (error) {
        console.error(
          `Failed to setup tools for ${serverConfig.server.name}:`,
          error
        );
      }
    }

    // Create the agent with configured model and tools
    // The custom client has already been set via setDefaultOpenAIClient()
    this.agent = new Agent({
      name: "MCP-Playground-Assistant",
      instructions: this.buildInstructions(),
      model: this.modelConfig.modelId,
      tools: tools,
    });
  }

  /**
   * Setup custom OpenAI client for providers like WatsonX
   * This must be called BEFORE creating the agent
   */
  private setupCustomClient(): void {
    const clientConfig = this.getClientConfig();

    console.log("[ChatAgent] Setting up custom client:", {
      provider: this.modelConfig.provider,
      hasApiKey: !!clientConfig.apiKey,
      apiKeyLength: clientConfig.apiKey?.length,
      baseURL: clientConfig.baseURL,
    });

    // Disable OpenAI tracing for non-OpenAI providers
    // This prevents 401 errors when uploading traces to OpenAI servers
    if (this.modelConfig.provider !== "openai") {
      setTracingDisabled(true);
    }

    const customClient = new OpenAI({
      apiKey: clientConfig.apiKey,
      baseURL: clientConfig.baseURL,
      defaultQuery: clientConfig.defaultQuery,
      defaultHeaders: clientConfig.defaultHeaders,
      dangerouslyAllowBrowser: false,
    });

    console.log("[ChatAgent] OpenAI client created successfully");

    // ALWAYS set the default OpenAI client first
    // This ensures the Agent has a client to work with
    setDefaultOpenAIClient(customClient);
    console.log("[ChatAgent] Default OpenAI client set");

    if (this.modelConfig.provider !== "openai") {
      // Create custom model provider for non-OpenAI providers
      // This uses Chat Completions API instead of Responses API (which most providers don't support)
      this.customModelProvider = new CustomModelProvider(
        customClient,
        this.modelConfig.modelId
      );
      console.log("[ChatAgent] Custom model provider created");
    }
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

      // Use the SDK's Runner with custom model provider for non-OpenAI providers
      // This uses Chat Completions API instead of Responses API (which most providers don't support)
      console.log("[ChatAgent] Running agent with custom model provider:", {
        hasModelProvider: !!this.customModelProvider,
      });

      let stream;
      if (this.customModelProvider) {
        // Create a Runner with the custom model provider
        const runner = new Runner({
          modelProvider: this.customModelProvider,
        });

        stream = await runner.run(this.agent, lastUserMessage.content, {
          stream: true as const,
          maxTurns: 10,
        });
      } else {
        // For OpenAI, use the default client that was set
        const runner = new Runner();
        stream = await runner.run(this.agent, lastUserMessage.content, {
          stream: true as const,
          maxTurns: 10,
        });
      }

      console.log("[ChatAgent] Stream started successfully");

      // Process the stream events from the SDK
      for await (const event of stream) {
        console.log("[ChatAgent] Received event:", event.type);

        // Handle raw model stream events (text deltas from the LLM)
        if (event.type === "raw_model_stream_event") {
          const data = event.data;

          // Handle text delta events
          if (data.type === "output_text_delta" && "delta" in data) {
            yield {
              type: "text",
              content: data.delta,
            };
          }
        }

        // Handle run item stream events (tool calls, tool outputs, messages, etc.)
        if (event.type === "run_item_stream_event") {
          const item = event.item;

          // Handle tool calls
          if (event.name === "tool_called" && item.type === "tool_call_item") {
            const rawItem = item.rawItem;

            // Extract tool call details from the raw item
            if (rawItem.type === "function_call") {
              const serverName = this.getServerNameForTool(rawItem.name);
              const serverId = this.getServerIdForTool(rawItem.name);

              yield {
                type: "tool_call",
                toolCall: {
                  id: rawItem.callId || `call_${Date.now()}`,
                  toolName: rawItem.name,
                  serverName: serverName,
                  serverId: serverId,
                  arguments: JSON.parse(rawItem.arguments || "{}"),
                  timestamp: Date.now(),
                  status: "running",
                },
              };
            }
          }

          // Handle tool outputs
          if (
            event.name === "tool_output" &&
            item.type === "tool_call_output_item"
          ) {
            const rawItem = item.rawItem;

            // Extract tool output from the raw item
            if (rawItem.type === "function_call_result") {
              const output = rawItem.output;
              const textOutput =
                output.type === "text" ? output.text : JSON.stringify(output);

              yield {
                type: "tool_result",
                toolResult: {
                  toolCallId: rawItem.callId || "",
                  result: textOutput,
                  error:
                    rawItem.status === "incomplete"
                      ? "Tool execution failed"
                      : undefined,
                },
              };
            }
          }
        }
      }

      yield { type: "done" };
    } catch (error) {
      console.error("[ChatAgent] General error:", error);
      yield {
        type: "error",
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  private getClientConfig() {
    if (this.modelConfig.provider === "watsonx") {
      // Configure for WatsonX AI
      // NOTE: Use base URL only (e.g., https://us-south.ml.cloud.ibm.com)
      // WatsonX client will handle the /ml/v1/text/chat path internally
      const baseUrl =
        this.modelConfig.endpoint ||
        process.env.WATSONX_ENDPOINT ||
        "https://us-south.ml.cloud.ibm.com";

      const projectId =
        this.modelConfig.projectId || process.env.WATSONX_PROJECT_ID;

      const apiKey = this.modelConfig.apiKey || process.env.WATSONX_API_KEY;

      if (!apiKey) {
        throw new Error(
          "WatsonX API key is required. Set WATSONX_API_KEY environment variable or pass it in modelConfig."
        );
      }

      if (!projectId) {
        throw new Error(
          "WatsonX Project ID is required. Set WATSONX_PROJECT_ID environment variable or pass it in modelConfig."
        );
      }

      return {
        baseURL: `${baseUrl}/v1`,
        apiKey: apiKey,
        defaultQuery: {
          version: "2023-05-29",
          project_id: projectId,
        },
        defaultHeaders: {
          "Content-Type": "application/json",
        },
      };
    }

    // For OpenAI or Anthropic
    return {
      baseURL: this.modelConfig.endpoint || "https://api.openai.com/v1",
      apiKey: this.modelConfig.apiKey || process.env.OPENAI_API_KEY || "",
    };
  }

  private buildInstructions(): string {
    const toolsList = this.serverConfigs
      .filter((sc) => sc.enabled)
      .flatMap((sc) =>
        sc.selectedTools.map((toolName) => {
          const tool = sc.server.tools?.find((t) => t.name === toolName);
          return tool ? `- ${tool.name}: ${tool.description}` : "";
        })
      )
      .filter(Boolean)
      .join("\n");

    return `You are an intelligent AI assistant powered by ${
      this.modelConfig.modelName
    }.

You have access to various tools from MCP (Model Context Protocol) servers:

${toolsList || "No tools currently available."}

When interacting with users:
1. Think step-by-step about what information you need
2. Use tools when needed to provide accurate, up-to-date information
3. Call the appropriate tool with the correct parameters
4. Use the tool results to formulate your response
5. Be concise but thorough in your explanations
6. Provide clear reasoning for your actions

Always provide helpful, accurate, and actionable responses.`;
  }

  private convertSchemaToZod(schema?: {
    type: string;
    properties?: Record<string, unknown>;
    required?: string[];
  }): z.ZodType {
    if (!schema || !schema.properties) {
      return z.object({});
    }

    const zodObject: Record<string, z.ZodType> = {};

    for (const [key, value] of Object.entries(schema.properties)) {
      const prop = value as {
        type: string;
        description?: string;
        enum?: string[];
        items?: unknown;
      };

      let zodType: z.ZodType;

      switch (prop.type) {
        case "string":
          if (prop.enum) {
            zodType = z.enum(prop.enum as [string, ...string[]]);
          } else {
            zodType = z.string();
          }
          break;
        case "number":
          zodType = z.number();
          break;
        case "integer":
          zodType = z.number().int();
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

      // Add description if available
      if (prop.description) {
        zodType = zodType.describe(prop.description);
      }

      // Make optional if not required
      if (!schema.required?.includes(key)) {
        zodType = zodType.optional();
      }

      zodObject[key] = zodType;
    }

    return z.object(zodObject);
  }

  private getServerNameForTool(toolName: string): string {
    for (const config of this.serverConfigs) {
      if (config.selectedTools.includes(toolName)) {
        return config.server.name;
      }
    }
    return "Unknown";
  }

  private getServerIdForTool(toolName: string): string {
    for (const config of this.serverConfigs) {
      if (config.selectedTools.includes(toolName)) {
        return config.server.id;
      }
    }
    return "";
  }
}
