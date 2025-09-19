import {
  MCPConnection,
  MCPServerInfo,
  MCPToolResponse,
  MCPToolParameter,
  MCPToolSchema,
  MCPServerCapabilities,
} from "@/types/mcp";

interface HttpServer {
  id: string;
  name: string;
  port: number;
  baseUrl: string;
  status: "connected" | "disconnected" | "error";
}

interface HttpToolDefinition {
  name: string;
  description?: string;
  inputSchema?: {
    properties?: Record<string, unknown>;
  };
}

class HttpMCPService {
  private servers: Map<string, HttpServer> = new Map();

  /**
   * Connect to an HTTP MCP server
   */
  async connect(serverId: string, endpoint: string): Promise<MCPConnection> {
    const connectionId = `${serverId}-http-${Date.now()}`;

    try {
      const url = new URL(endpoint);

      // Validate HTTP/HTTPS endpoint
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error(
          "Only HTTP/HTTPS endpoints are supported for HTTP servers"
        );
      }

      // Test connection with health check
      const healthResponse = await fetch(`${endpoint}/health`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });

      if (!healthResponse.ok) {
        throw new Error(
          `Server health check failed: ${healthResponse.status} ${healthResponse.statusText}`
        );
      }

      await healthResponse.json(); // Validate JSON response

      // Store server info
      const server: HttpServer = {
        id: connectionId,
        name: serverId,
        port: url.port
          ? parseInt(url.port)
          : url.protocol === "https:"
          ? 443
          : 80,
        baseUrl: endpoint,
        status: "connected",
      };

      this.servers.set(connectionId, server);

      const connection: MCPConnection = {
        id: connectionId,
        serverId,
        endpoint,
        status: "connected",
        lastConnected: new Date(),
      };

      return connection;
    } catch (error) {
      console.error("HTTP MCP connection failed:", error);
      throw new Error(
        `Failed to connect to HTTP MCP server: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Disconnect from an HTTP MCP server
   */
  async disconnect(connectionId: string): Promise<void> {
    const server = this.servers.get(connectionId);
    if (server) {
      server.status = "disconnected";
      this.servers.delete(connectionId);
    }
  }

  /**
   * Get server information and available tools
   */
  async getServerInfo(connectionId: string): Promise<MCPServerInfo> {
    const server = this.servers.get(connectionId);
    if (!server) {
      throw new Error(
        `No HTTP server found with connection ID: ${connectionId}`
      );
    }

    try {
      // Get tools from HTTP server
      const toolsResponse = await fetch(`${server.baseUrl}/tools`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(30000), // 30 second timeout
      });

      if (!toolsResponse.ok) {
        throw new Error(
          `Failed to get tools: ${toolsResponse.status} ${toolsResponse.statusText}`
        );
      }

      const toolsData = await toolsResponse.json();

      // Convert HTTP tools response to MCP format
      const tools: MCPToolSchema[] = toolsData.tools
        ? toolsData.tools.map((tool: HttpToolDefinition) => ({
            name: tool.name,
            description: tool.description || "",
            inputSchema: {
              type: "object" as const,
              properties: this.convertHttpToolParameters(
                tool.inputSchema?.properties || {}
              ),
            },
          }))
        : [];

      const capabilities: MCPServerCapabilities = {
        tools: true,
        resources: false,
        prompts: false,
        sampling: false,
      };

      const serverInfo: MCPServerInfo = {
        name: server.name,
        version: toolsData.version || "1.0.0",
        capabilities,
        tools,
      };

      return serverInfo;
    } catch (error) {
      console.error("Failed to get HTTP server info:", error);
      throw new Error(
        `Failed to get server info: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Convert HTTP tool parameters to MCP format
   */
  private convertHttpToolParameters(
    properties: Record<string, unknown>
  ): Record<string, MCPToolParameter> {
    const mcpParameters: Record<string, MCPToolParameter> = {};

    for (const [key, prop] of Object.entries(properties)) {
      const propObj = prop as Record<string, unknown>;
      mcpParameters[key] = {
        name: key,
        type: this.convertSchemaType((propObj.type as string) || "string"),
        description: (propObj.description as string) || "",
        required: (propObj.required as boolean) || false,
        default: propObj.default as
          | string
          | number
          | boolean
          | string[]
          | Record<string, unknown>
          | undefined,
        enum: propObj.enum as string[] | undefined,
      };
    }

    return mcpParameters;
  }

  /**
   * Convert JSON schema type to MCPToolParameter type
   */
  private convertSchemaType(
    schemaType: string
  ): "string" | "number" | "boolean" | "array" | "object" {
    switch (schemaType) {
      case "integer":
      case "number":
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
    parameters: Record<string, unknown>
  ): Promise<MCPToolResponse> {
    const server = this.servers.get(connectionId);
    if (!server) {
      throw new Error(
        `No HTTP server found with connection ID: ${connectionId}`
      );
    }

    try {
      const startTime = Date.now();

      // Execute tool via HTTP POST
      const response = await fetch(`${server.baseUrl}/tools/${toolName}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer your-token", // You might want to make this configurable
        },
        body: JSON.stringify(parameters),
        signal: AbortSignal.timeout(300000), // 5 minute timeout for tool execution
      });

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Tool execution failed: ${response.status} ${response.statusText}\n${errorText}`
        );
      }

      const result = await response.json();

      const toolResponse: MCPToolResponse = {
        content: [
          {
            type: "text",
            text:
              typeof result === "string"
                ? result
                : JSON.stringify(result, null, 2),
            data: typeof result === "object" ? result : undefined,
          },
        ],
        isError: false,
        timestamp: new Date(),
        executionTime,
      };

      return toolResponse;
    } catch (error) {
      console.error("HTTP tool execution failed:", error);

      const toolResponse: MCPToolResponse = {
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
        executionTime: 0,
      };

      return toolResponse;
    }
  }

  /**
   * Get connection status
   */
  getConnectionStatus(
    connectionId: string
  ): "connected" | "disconnected" | "error" {
    const server = this.servers.get(connectionId);
    return server?.status || "disconnected";
  }

  /**
   * List all active connections
   */
  getActiveConnections(): string[] {
    return Array.from(this.servers.keys()).filter(
      (connectionId) => this.servers.get(connectionId)?.status === "connected"
    );
  }

  /**
   * Test server health
   */
  async testHealth(endpoint: string): Promise<boolean> {
    try {
      const response = await fetch(`${endpoint}/health`, {
        method: "GET",
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Get server port from endpoint
   */
  getServerPort(endpoint: string): number | null {
    try {
      const url = new URL(endpoint);
      if (url.port) {
        return parseInt(url.port);
      }
      return url.protocol === "https:" ? 443 : 80;
    } catch {
      return null;
    }
  }
}

export const httpMCPService = new HttpMCPService();
