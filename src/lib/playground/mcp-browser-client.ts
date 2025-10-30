/**
 * Browser-based MCP Client for Local Servers
 * 
 * This client runs in the user's browser and connects to MCP servers
 * running on the user's local machine (localhost).
 * 
 * Supports:
 * - HTTP endpoints (with CORS)
 * - WebSocket connections
 * - Proxy mode (via local proxy server)
 */

import { PlaygroundServerConfig } from "@/types/playground";

export interface MCPToolDefinition {
  name: string;
  description?: string;
  inputSchema?: {
    type: string;
    properties?: Record<string, unknown>;
    required?: string[];
  };
}

export interface MCPToolCallResult {
  content: Array<{
    type: string;
    text?: string;
    [key: string]: unknown;
  }>;
  isError?: boolean;
}

export class MCPBrowserClient {
  private serverConfig: PlaygroundServerConfig;
  private wsConnection: WebSocket | null = null;
  private requestId = 0;
  private pendingRequests = new Map<
    number,
    {
      resolve: (value: unknown) => void;
      reject: (error: Error) => void;
    }
  >();

  constructor(serverConfig: PlaygroundServerConfig) {
    this.serverConfig = serverConfig;
  }

  /**
   * Connect to local MCP server
   */
  async connect(): Promise<void> {
    const { server, connectionMode } = this.serverConfig;

    console.log(
      `[MCPBrowserClient] Connecting to ${server.name} in ${connectionMode} mode`
    );

    if (connectionMode === "client-side") {
      // HTTP or WebSocket connection to localhost
      if (server.connectionModes?.websocket?.enabled) {
        await this.connectWebSocket();
      } else if (server.connectionModes?.http?.enabled) {
        // HTTP doesn't need persistent connection
        console.log(
          `[MCPBrowserClient] HTTP mode - will connect on demand`
        );
      } else {
        throw new Error(
          `Server ${server.name} does not support client-side connections. Please enable HTTP or WebSocket mode.`
        );
      }
    } else if (connectionMode === "proxy") {
      await this.connectProxy();
    } else {
      throw new Error(
        `Invalid connection mode: ${connectionMode} for browser client`
      );
    }
  }

  /**
   * Connect via WebSocket (direct to localhost or proxy)
   */
  private async connectWebSocket(): Promise<void> {
    const { server, localConfig } = this.serverConfig;
    const wsUrl =
      localConfig?.proxyUrl ||
      `ws://localhost:${server.connectionModes?.websocket?.port}${server.connectionModes?.websocket?.endpoint || "/mcp"}`;

    return new Promise((resolve, reject) => {
      this.wsConnection = new WebSocket(wsUrl);

      this.wsConnection.onopen = () => {
        console.log(`[MCPBrowserClient] WebSocket connected to ${wsUrl}`);
        resolve();
      };

      this.wsConnection.onerror = (error) => {
        console.error(`[MCPBrowserClient] WebSocket error:`, error);
        reject(
          new Error(
            `Failed to connect to ${server.name} at ${wsUrl}. Make sure the server is running and CORS is enabled.`
          )
        );
      };

      this.wsConnection.onmessage = (event) => {
        this.handleWebSocketMessage(event);
      };

      this.wsConnection.onclose = () => {
        console.log(`[MCPBrowserClient] WebSocket closed`);
        this.wsConnection = null;
      };
    });
  }

  /**
   * Connect via proxy server
   */
  private async connectProxy(): Promise<void> {
    const { localConfig, server } = this.serverConfig;

    if (!localConfig?.proxyUrl) {
      throw new Error(
        "Proxy URL not configured. Please start @fusion-mcp/proxy and configure the URL."
      );
    }

    const proxyUrl = localConfig.proxyUrl;

    return new Promise((resolve, reject) => {
      this.wsConnection = new WebSocket(proxyUrl);

      this.wsConnection.onopen = () => {
        console.log(
          `[MCPBrowserClient] Connected to proxy at ${localConfig.proxyUrl}`
        );

        // Extract command, args, env from server configuration
        let command: string | undefined;
        let args: string[] | undefined;
        let env: Record<string, string> | undefined;

        console.log("[MCPBrowserClient] Server config:", {
          hasConfigJson: !!server.configurationJson,
          hasLocal: !!server.configurationJson?.local,
          hasLocalConfig: !!server.configurationJson?.local?.configJson,
        });

        // Try to parse configurationJson if available
        if (server.configurationJson?.local?.configJson) {
          try {
            const config = JSON.parse(server.configurationJson.local.configJson);
            console.log("[MCPBrowserClient] Parsed config:", config);
            
            // Try multiple keys: exact server.id, shorter name (e.g., "salesforce"), or first available key
            let serverConfig = null;
            
            if (config.mcpServers) {
              // Try exact match first
              serverConfig = config.mcpServers[server.id];
              
              // Try shorter name (e.g., "salesforce-mcp-server" -> "salesforce")
              if (!serverConfig) {
                const shortName = server.id.replace(/-mcp-server$/, '');
                serverConfig = config.mcpServers[shortName];
                console.log(`[MCPBrowserClient] Trying short name: ${shortName}`, !!serverConfig);
              }
              
              // Try first available key
              if (!serverConfig) {
                const keys = Object.keys(config.mcpServers);
                if (keys.length > 0) {
                  serverConfig = config.mcpServers[keys[0]];
                  console.log(`[MCPBrowserClient] Using first available key: ${keys[0]}`);
                }
              }
            } else {
              // Direct config without mcpServers wrapper
              serverConfig = config[server.id] || config;
            }
            
            if (serverConfig) {
              command = serverConfig.command;
              args = serverConfig.args;
              env = serverConfig.env;
              console.log("[MCPBrowserClient] Extracted spawn config:", { command, args, env });
            } else {
              console.warn("[MCPBrowserClient] No server config found in parsed JSON");
            }
          } catch (error) {
            console.warn("[MCPBrowserClient] Failed to parse configurationJson:", error);
          }
        } else {
          console.warn(
            "[MCPBrowserClient] No configurationJson found for stdio server. " +
            "Proxy mode requires command/args/env to spawn the server process. " +
            "Please configure the server with spawn command details."
          );
          
          // Fallback: Use npx for known servers (for Salesforce MCP server)
          if (server.id === "salesforce-mcp-server") {
            console.log("[MCPBrowserClient] Using Salesforce MCP server fallback config with npx");
            command = "npx";
            args = ["-y", "@kirtijha/salesforce-mcp-server"];
            // Use environment variables from process.env on proxy side
            env = {
              SALESFORCE_CONNECTION_TYPE: "User_Password",
              // Note: These should be set in the proxy's environment
              // Users need to configure: SALESFORCE_USERNAME, SALESFORCE_PASSWORD, etc.
            };
          }
        }

        // Send server registration to proxy and wait for confirmation
        const id = ++this.requestId;
        const message = {
          jsonrpc: "2.0",
          method: "register_server",
          params: {
            serverId: server.id,
            serverName: server.name,
            useMcpJson: true, // Tell proxy to read from user's mcp.json
            mcpConfigKey: server.id.replace(/-mcp-server$/, ''), // Try short name (e.g., "salesforce")
            ...(command && { command }), // Include command/args/env if found in configJson (as backup)
            ...(args && { args }),
            ...(env && { env }),
          },
          id,
        } as const;

        // Create a pending promise so handleWebSocketMessage can resolve/reject it
        this.pendingRequests.set(id, {
          resolve: (() => {}) as (value: unknown) => void,
          reject: (() => {}) as (err: Error) => void,
        });

        // Send registration
        console.log(`[MCPBrowserClient] Sending register_server:`, message.params);
        this.wsConnection?.send(JSON.stringify(message));

        // Wait for response (or timeout)
        const waitForResponse = new Promise<void>((res, rej) => {
          // overwrite with resolvers that resolve the outer promise
          this.pendingRequests.set(id, {
            resolve: (() => res()) as (value: unknown) => void,
            reject: ((err: Error) => rej(err)) as (err: Error) => void,
          });

          // Timeout after 10s
          setTimeout(() => {
            if (this.pendingRequests.has(id)) {
              this.pendingRequests.delete(id);
              rej(new Error("Proxy register_server timeout"));
            }
          }, 10000);
        });

        waitForResponse
          .then(() => {
            console.log(`[MCPBrowserClient] Proxy registered server ${server.id}`);
            resolve();
          })
          .catch((err) => {
            console.error(`[MCPBrowserClient] Proxy register failed:`, err);
            reject(err instanceof Error ? err : new Error(String(err)));
          });
      };

      this.wsConnection.onerror = (error) => {
        console.error(`[MCPBrowserClient] Proxy connection error:`, error);
        reject(
          new Error(
            `Failed to connect to proxy at ${localConfig.proxyUrl}. Make sure @fusion-mcp/proxy is running.`
          )
        );
      };

      this.wsConnection.onmessage = (event) => {
        this.handleWebSocketMessage(event);
      };

      this.wsConnection.onclose = () => {
        console.log(`[MCPBrowserClient] Proxy connection closed`);
        this.wsConnection = null;
      };
    });
  }

  /**
   * Handle WebSocket messages
   */
  private handleWebSocketMessage(event: MessageEvent): void {
    try {
      const response = JSON.parse(event.data);

      if (response.id !== undefined) {
        const pending = this.pendingRequests.get(response.id);
        if (pending) {
          if (response.error) {
            pending.reject(
              new Error(response.error.message || "Request failed")
            );
          } else {
            pending.resolve(response.result);
          }
          this.pendingRequests.delete(response.id);
        }
      }
    } catch (error) {
      console.error("[MCPBrowserClient] Failed to parse message:", error);
    }
  }

  /**
   * List available tools from the server
   */
  async listTools(): Promise<MCPToolDefinition[]> {
    const { server, connectionMode } = this.serverConfig;

    if (connectionMode === "client-side" && server.connectionModes?.http?.enabled) {
      return this.listToolsHTTP();
    } else if (this.wsConnection) {
      return this.listToolsWebSocket();
    } else {
      throw new Error("Not connected to server");
    }
  }

  /**
   * List tools via HTTP
   */
  private async listToolsHTTP(): Promise<MCPToolDefinition[]> {
    const { server } = this.serverConfig;
    const baseUrl = `http://localhost:${server.connectionModes?.http?.port}`;
    const toolsEndpoint =
      server.connectionModes?.http?.toolsEndpoint || "/mcp/tools";

    try {
      const response = await fetch(`${baseUrl}${toolsEndpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(this.serverConfig.authConfig?.apiKey && {
            Authorization: `Bearer ${this.serverConfig.authConfig.apiKey}`,
          }),
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "tools/list",
          id: ++this.requestId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data.result?.tools || [];
    } catch (error) {
      console.error("[MCPBrowserClient] List tools failed:", error);
      throw new Error(
        `Failed to list tools from ${server.name}: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * List tools via WebSocket
   */
  private async listToolsWebSocket(): Promise<MCPToolDefinition[]> {
    if (!this.wsConnection) {
      throw new Error("WebSocket not connected");
    }

    const id = ++this.requestId;
    const { server, connectionMode } = this.serverConfig;

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { 
        resolve: resolve as (value: unknown) => void, 
        reject 
      });

      // For proxy mode, include serverId in params
      const message: {
        jsonrpc: string;
        method: string;
        id: number;
        params?: { serverId: string };
      } = {
        jsonrpc: "2.0",
        method: "tools/list",
        id,
      };

      if (connectionMode === "proxy") {
        message.params = { serverId: server.id };
      }

      this.wsConnection?.send(JSON.stringify(message));

      // Timeout after 10 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error("Request timeout"));
        }
      }, 10000);
    }) as Promise<MCPToolDefinition[]>;
  }

  /**
   * Call a tool
   */
  async callTool(
    toolName: string,
    args: Record<string, unknown>
  ): Promise<MCPToolCallResult> {
    const { server, connectionMode } = this.serverConfig;

    console.log(`[MCPBrowserClient] Calling tool: ${toolName}`, args);

    if (connectionMode === "client-side" && server.connectionModes?.http?.enabled) {
      return this.callToolHTTP(toolName, args);
    } else if (this.wsConnection) {
      return this.callToolWebSocket(toolName, args);
    } else {
      throw new Error("Not connected to server");
    }
  }

  /**
   * Call tool via HTTP
   */
  private async callToolHTTP(
    toolName: string,
    args: Record<string, unknown>
  ): Promise<MCPToolCallResult> {
    const { server } = this.serverConfig;
    const baseUrl = `http://localhost:${server.connectionModes?.http?.port}`;
    const endpoint = server.connectionModes?.http?.endpoint || "/mcp";

    try {
      const response = await fetch(`${baseUrl}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(this.serverConfig.authConfig?.apiKey && {
            Authorization: `Bearer ${this.serverConfig.authConfig.apiKey}`,
          }),
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "tools/call",
          params: {
            name: toolName,
            arguments: args,
          },
          id: ++this.requestId,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${data.error.message || "Tool execution failed"}`,
            },
          ],
          isError: true,
        };
      }

      return data.result;
    } catch (error) {
      console.error("[MCPBrowserClient] Tool call failed:", error);
      return {
        content: [
          {
            type: "text",
            text: `Error calling tool ${toolName}: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }

  /**
   * Call tool via WebSocket
   */
  private async callToolWebSocket(
    toolName: string,
    args: Record<string, unknown>
  ): Promise<MCPToolCallResult> {
    if (!this.wsConnection) {
      throw new Error("WebSocket not connected");
    }

    const id = ++this.requestId;
    const { server, connectionMode } = this.serverConfig;

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { 
        resolve: resolve as (value: unknown) => void, 
        reject 
      });

      // For proxy mode, include serverId in params
      const params = connectionMode === "proxy" 
        ? {
            serverId: server.id,
            name: toolName,
            arguments: args,
          }
        : {
            name: toolName,
            arguments: args,
          };

      this.wsConnection?.send(
        JSON.stringify({
          jsonrpc: "2.0",
          method: "tools/call",
          params,
          id,
        })
      );

      // Timeout after 30 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error("Tool call timeout"));
        }
      }, 30000);
    }) as Promise<MCPToolCallResult>;
  }

  /**
   * Disconnect from server
   */
  async disconnect(): Promise<void> {
    if (this.wsConnection) {
      this.wsConnection.close();
      this.wsConnection = null;
    }

    // Reject all pending requests
    this.pendingRequests.forEach(({ reject }) => {
      reject(new Error("Connection closed"));
    });
    this.pendingRequests.clear();

    console.log(
      `[MCPBrowserClient] Disconnected from ${this.serverConfig.server.name}`
    );
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return (
      this.wsConnection !== null &&
      this.wsConnection.readyState === WebSocket.OPEN
    );
  }
}
