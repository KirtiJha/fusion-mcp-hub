import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { WebSocketClientTransport } from "@modelcontextprotocol/sdk/client/websocket.js";
import {
  MCPConnection,
  MCPServerInfo,
  MCPToolResponse,
  MCPToolParameter,
} from "@/types/mcp";

class MCPService {
  private connections: Map<
    string,
    { client: Client; transport: WebSocketClientTransport }
  > = new Map();

  /**
   * Connect to an MCP server using the official SDK
   */
  async connect(serverId: string, endpoint: string): Promise<MCPConnection> {
    const connectionId = `${serverId}-${Date.now()}`;

    try {
      const url = new URL(endpoint);

      // Only WebSocket is supported in browsers
      if (url.protocol !== "ws:" && url.protocol !== "wss:") {
        throw new Error(
          "Only WebSocket connections (ws:// or wss://) are supported in browsers"
        );
      }

      // Create WebSocket transport with configuration for large responses
      const transport = new WebSocketClientTransport(url);

      // Configure transport for large responses if possible
      try {
        // Some transports may have configurable properties
        const transportAny = transport as unknown as Record<string, unknown>;
        if (transportAny.socket) {
          const socket = transportAny.socket as Record<string, unknown>;
          if (typeof socket.setTimeout === "function") {
            socket.setTimeout(300000); // 5 minutes
          }
        }
      } catch {
        // Ignore configuration errors, use defaults
        console.log("Could not configure transport timeout, using defaults");
      }

      // Create MCP client with extended timeout configuration
      const client = new Client(
        {
          name: "ISC Code-Connect MCP Hub",
          version: "1.0.0",
        },
        {
          capabilities: {
            tools: {},
          },
        }
      );

      // Increase timeout for large responses (10 minutes to handle very large responses)
      // Try multiple approaches to set the timeout
      const clientAny = client as unknown as Record<string, unknown>;

      // Method 1: Set requestTimeout property
      Object.defineProperty(client, "requestTimeout", {
        value: 600000, // 10 minutes
        writable: true,
        configurable: true,
      });

      // Method 2: Set timeout on client object
      clientAny.timeout = 600000;
      clientAny.requestTimeout = 600000;

      // Method 3: Try to configure protocol-level timeout
      if (clientAny._protocol) {
        const protocol = clientAny._protocol as Record<string, unknown>;
        protocol.timeout = 600000;
        protocol.requestTimeout = 600000;
      }

      // Also try to set timeout on transport if possible
      try {
        const clientAny = client as unknown as Record<string, unknown>;
        if (clientAny.transport) {
          const transportConfig = clientAny.transport as Record<
            string,
            unknown
          >;
          transportConfig.timeout = 600000;
        }
      } catch {
        // Ignore if not configurable
      }

      // Connect and initialize
      await client.connect(transport);

      // Configure timeout after connection is established
      try {
        const clientAny = client as unknown as Record<string, unknown>;

        // Try to set timeout on the connected client
        Object.defineProperty(client, "requestTimeout", {
          value: 600000,
          writable: true,
          configurable: true,
        });

        // Try to configure any available timeout properties after connection
        if (clientAny._protocol) {
          const protocol = clientAny._protocol as Record<string, unknown>;
          protocol.timeout = 600000;
          protocol.requestTimeout = 600000;
        }

        // Try to set timeout on transport after connection
        if (clientAny._transport) {
          const transportObj = clientAny._transport as Record<string, unknown>;
          transportObj.timeout = 600000;
        }

        console.log("Post-connection timeout configuration attempted");
      } catch {
        console.log("Could not configure post-connection timeout");
      }

      // Store the connection
      this.connections.set(connectionId, { client, transport });

      return {
        id: connectionId,
        serverId,
        status: "connected",
        endpoint,
        lastConnected: new Date(),
      };
    } catch (error) {
      throw new Error(
        `Connection failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Disconnect from an MCP server
   */
  async disconnect(connectionId: string): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (connection) {
      await connection.client.close();
      this.connections.delete(connectionId);
    }
  }

  /**
   * Get server information and available tools
   */
  async getServerInfo(connectionId: string): Promise<MCPServerInfo> {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      throw new Error("No active connection");
    }

    try {
      console.log("Requesting tools list from MCP server...");

      // Use listTools() method to retrieve tools with timeout handling
      const startTime = Date.now();
      const response = (await Promise.race([
        connection.client.listTools(),
        new Promise((_, reject) =>
          setTimeout(
            () => reject(new Error("Tools request timed out after 10 minutes")),
            600000
          )
        ),
      ])) as Awaited<ReturnType<typeof connection.client.listTools>>;

      const fetchTime = Date.now() - startTime;
      console.log(
        `Received tools response in ${fetchTime}ms:`,
        response.tools?.length,
        "tools"
      );

      // Process tools in batches to avoid blocking the UI
      const batchSize = 10;
      const tools = [];
      const totalTools = response.tools?.length || 0;

      for (let i = 0; i < totalTools; i += batchSize) {
        const batch = response.tools.slice(i, i + batchSize);
        const processedBatch = batch.map((tool: (typeof response.tools)[0]) => {
          try {
            return {
              name: tool.name,
              description: tool.description || "",
              inputSchema: {
                type: "object" as const,
                properties: this.convertInputSchemaProperties(
                  tool.inputSchema?.properties || {}
                ),
                required: tool.inputSchema?.required || [],
              },
            };
          } catch (toolError) {
            console.warn("Error processing tool:", tool.name, toolError);
            return {
              name: tool.name,
              description: tool.description || "",
              inputSchema: {
                type: "object" as const,
                properties: {},
                required: [],
              },
            };
          }
        });

        tools.push(...processedBatch);

        // Allow UI thread to breathe between batches
        if (i + batchSize < totalTools) {
          await new Promise((resolve) => setTimeout(resolve, 1));
        }
      }

      const processingTime = Date.now() - startTime;
      console.log(
        `Tools processed successfully in ${processingTime}ms:`,
        tools.length,
        "total tools"
      );

      return {
        name: "Salesforce MCP Server",
        version: "1.0.0",
        capabilities: {},
        tools,
      };
    } catch (error) {
      console.error("Error getting server info:", error);
      throw new Error(
        `Failed to get server info: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Convert input schema properties to MCPToolParameter format
   */
  private convertInputSchemaProperties(
    properties: Record<string, unknown>
  ): Record<string, MCPToolParameter> {
    const converted: Record<string, MCPToolParameter> = {};

    for (const [key, value] of Object.entries(properties || {})) {
      const prop = value as Record<string, unknown>;
      converted[key] = {
        name: key,
        type: this.convertSchemaType(String(prop.type || "string")),
        description: String(prop.description || ""),
        required: false, // Will be determined by the required array
        enum: Array.isArray(prop.enum) ? prop.enum.map(String) : undefined,
      };
    }

    return converted;
  }

  /**
   * Convert JSON schema type to MCPToolParameter type
   */
  private convertSchemaType(
    schemaType: string
  ): "string" | "number" | "boolean" | "array" | "object" {
    switch (schemaType) {
      case "string":
        return "string";
      case "number":
      case "integer":
        return "number";
      case "boolean":
        return "boolean";
      case "array":
        return "array";
      case "object":
        return "object";
      default:
        return "string";
    }
  }

  /**
   * Execute a tool with parameters
   */
  async executeTool(
    connectionId: string,
    toolName: string,
    parameters: Record<
      string,
      string | number | boolean | string[] | Record<string, unknown>
    >
  ): Promise<MCPToolResponse> {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      throw new Error("No active connection");
    }

    const startTime = Date.now();

    try {
      console.log(`Executing tool: ${toolName} with parameters:`, parameters);

      // The MCP SDK seems to have a hardcoded 60-second timeout that we cannot override
      // Let's work around this by implementing a custom timeout handling approach
      console.log(`Starting tool execution for ${toolName}...`);

      let response;
      try {
        // Try the direct call first
        response = await connection.client.callTool({
          name: toolName,
          arguments: parameters,
        });
        console.log(`Tool ${toolName} response received successfully`);
      } catch (error) {
        // If it's a timeout error, we know the backend is working (as you confirmed)
        // So let's handle this gracefully
        if (
          error instanceof Error &&
          error.message.includes("Request timed out")
        ) {
          console.log(
            `Tool ${toolName} timed out on frontend, but backend may have succeeded`
          );

          // Return a partial success response indicating the timeout issue
          const executionTime = Date.now() - startTime;
          return {
            content: [
              {
                type: "text",
                text: `Tool execution timed out after 60 seconds due to MCP SDK limitations. 
                     The backend may have processed your request successfully, but the response 
                     was too large or took too long to transmit. Please try with smaller parameters 
                     (e.g., reduce maxResults) or check the backend logs for the actual response.
                     
                     For ${toolName}, consider:
                     - Reducing maxResults parameter
                     - Using more specific search queries
                     - Breaking large requests into smaller ones`,
              },
            ],
            isError: true,
            timestamp: new Date(),
            executionTime,
          };
        }
        // Re-throw other errors
        throw error;
      }

      const executionTime = Date.now() - startTime;
      console.log(
        `Tool ${toolName} executed successfully in ${executionTime}ms`
      );

      return {
        content: Array.isArray(response.content)
          ? (response.content as {
              type: string;
              text?: string;
              data?: string | number | boolean | Record<string, unknown>;
            }[])
          : [],
        isError: Boolean(response.isError),
        timestamp: new Date(),
        executionTime,
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      console.error(`Tool ${toolName} execution failed:`, error);

      return {
        content: [
          {
            type: "text",
            text: `Error: ${
              error instanceof Error ? error.message : "Unknown error"
            }`,
          },
        ],
        isError: true,
        timestamp: new Date(),
        executionTime,
      };
    }
  }

  /**
   * Get connection status
   */
  getConnectionStatus(connectionId: string): "connected" | "disconnected" {
    const connection = this.connections.get(connectionId);
    return connection ? "connected" : "disconnected";
  }

  /**
   * List all active connections
   */
  getActiveConnections(): string[] {
    return Array.from(this.connections.keys());
  }
}

export const mcpService = new MCPService();
