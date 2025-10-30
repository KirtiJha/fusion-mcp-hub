import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { PlaygroundServerConfig } from "@/types/playground";

type MCPTransport = StdioClientTransport | SSEClientTransport | StreamableHTTPClientTransport;

export class MCPClientManager {
  private clients: Map<string, Client> = new Map();
  private transports: Map<string, MCPTransport> = new Map();

  async connectServer(config: PlaygroundServerConfig): Promise<void> {
    const serverId = config.server.id;

    // Close existing connection if any
    await this.disconnectServer(serverId);

    try {
      const client = new Client(
        {
          name: `playground-${serverId}`,
          version: "1.0.0",
        },
        {
          capabilities: {
            tools: {},
          },
        }
      );

      // Choose transport based on server configuration
      let transport: MCPTransport;

      if (config.server.httpEndpoint) {
        // Use HTTP/SSE transport for remote servers
        const url = new URL(config.server.httpEndpoint);
        
        console.log(`🔗 Attempting HTTP connection to: ${url.href}`);
        
        // Prepare headers for authentication
        const headers: Record<string, string> = {};
        
        // Handle different auth header formats
        if (config.authConfig?.type === "apiKey" && config.authConfig.apiKey) {
          // Check if server specifies custom auth header name
          const server = config.server as typeof config.server & { authHeader?: string };
          const authHeader = server.authHeader || "Authorization";
          
          if (authHeader === "Authorization") {
            // Standard Bearer token
            headers["Authorization"] = `Bearer ${config.authConfig.apiKey}`;
            console.log(`🔑 Using Authorization header with Bearer token`);
          } else {
            // Custom header (e.g., CONTEXT7_API_KEY, Context7-API-Key)
            headers[authHeader] = config.authConfig.apiKey;
            console.log(`🔑 Using custom header: ${authHeader}`);
          }
        } else {
          console.log(`ℹ️  No authentication configured`);
        }
        
        // Merge any additional credentials
        if (config.authConfig?.credentials) {
          Object.assign(headers, config.authConfig.credentials);
        }

        // Use Streamable HTTP (new protocol) for Context7 and modern MCP servers
        console.log(`🌐 Using Streamable HTTP transport (new protocol)...`);
        
        // Create custom fetch with proper settings
        const customFetch: typeof fetch = async (input, init) => {
          const url = typeof input === 'string' ? input : input.toString();
          const method = init?.method || 'GET';
          console.log(`[Fetch] ${method} ${url}`);
          console.log(`[Fetch] Headers:`, init?.headers);
          console.log(`[Fetch] Body:`, init?.body ? JSON.stringify(init.body).substring(0, 200) : 'none');
          
          try {
            const response = await fetch(input, {
              ...init,
              keepalive: true,
            } as RequestInit);
            console.log(`[Fetch] Response: ${response.status} ${response.statusText}`);
            console.log(`[Fetch] Response Headers:`, Object.fromEntries(response.headers.entries()));
            return response;
          } catch (error) {
            console.error(`[Fetch] Error for ${method} ${url}:`, error);
            throw error;
          }
        };
        
        transport = new StreamableHTTPClientTransport(url, {
          requestInit: Object.keys(headers).length > 0 ? { headers } : undefined,
          fetch: customFetch,
        });
        console.log(`✅ Configured Streamable HTTP transport for: ${config.server.name}`);
      } else {
        // Use stdio transport for local servers
        const command = this.getServerCommand(config);
        const args = this.getServerArgs(config);

        transport = new StdioClientTransport({
          command,
          args,
          env: this.getServerEnv(config),
        });

        console.log(`🖥️ Connecting to MCP server via stdio: ${config.server.name}`);
      }

      // Set up timeout for connection
      const connectionTimeout = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Connection timeout after 30 seconds')), 30000);
      });

      await Promise.race([
        client.connect(transport),
        connectionTimeout
      ]);

      this.clients.set(serverId, client);
      this.transports.set(serverId, transport);

      console.log(
        `✅ Connected to MCP server: ${config.server.name} (${serverId})`
      );
    } catch (error) {
      console.error(`❌ Failed to connect to server ${serverId}:`, error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to connect to ${config.server.name}: ${errorMessage}`);
    }
  }

  async disconnectServer(serverId: string): Promise<void> {
    const client = this.clients.get(serverId);
    if (client) {
      try {
        await client.close();
      } catch (error) {
        console.error(`Error closing client for ${serverId}:`, error);
      }
      this.clients.delete(serverId);
    }

    const transport = this.transports.get(serverId);
    if (transport) {
      this.transports.delete(serverId);
    }
  }

  async listTools(serverId: string): Promise<unknown[]> {
    const client = this.clients.get(serverId);
    if (!client) {
      throw new Error(`Server ${serverId} is not connected`);
    }

    const response = await client.listTools();
    return response.tools;
  }

  async callTool(
    serverId: string,
    toolName: string,
    args: Record<string, unknown>
  ): Promise<unknown> {
    const client = this.clients.get(serverId);
    if (!client) {
      throw new Error(`Server ${serverId} is not connected`);
    }

    const startTime = Date.now();
    try {
      const result = await client.callTool({
        name: toolName,
        arguments: args,
      });

      return {
        content: result.content,
        duration: Date.now() - startTime,
      };
    } catch (error) {
      throw new Error(
        `Tool execution failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  async disconnectAll(): Promise<void> {
    const serverIds = Array.from(this.clients.keys());
    await Promise.all(serverIds.map((id) => this.disconnectServer(id)));
  }

  private getServerCommand(config: PlaygroundServerConfig): string {
    // Extract command from server configuration
    // This might need to be adapted based on your server configuration structure
    if (config.server.githubUrl) {
      return "npx";
    }
    return "node";
  }

  private getServerArgs(config: PlaygroundServerConfig): string[] {
    // Extract args from server configuration
    if (config.server.githubUrl) {
      // For GitHub-based servers, use npx
      const repoName = config.server.githubUrl
        .split("/")
        .slice(-2)
        .join("/")
        .replace(".git", "");
      return ["-y", repoName];
    }
    return [];
  }

  private getServerEnv(
    config: PlaygroundServerConfig
  ): Record<string, string> | undefined {
    if (!config.authConfig) {
      return undefined;
    }

    const env: Record<string, string> = {};

    if (config.authConfig.type === "apiKey" && config.authConfig.apiKey) {
      env.API_KEY = config.authConfig.apiKey;
    }

    if (config.authConfig.credentials) {
      Object.assign(env, config.authConfig.credentials);
    }

    return Object.keys(env).length > 0 ? env : undefined;
  }
}
