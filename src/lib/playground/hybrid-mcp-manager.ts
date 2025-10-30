/**
 * Hybrid MCP Client Manager
 * 
 * Manages connections to both remote (server-side) and local (client-side) MCP servers.
 * Automatically determines the appropriate connection method based on server configuration.
 */

import { MCPBrowserClient } from "./mcp-browser-client";
import { PlaygroundServerConfig } from "@/types/playground";

export interface ToolCallResult {
  content: Array<{
    type: string;
    text?: string;
    [key: string]: unknown;
  }>;
  duration?: number;
  isError?: boolean;
}

export class HybridMCPClientManager {
  private browserClients: Map<string, MCPBrowserClient> = new Map();

  /**
   * Determine connection mode for a server
   */
  determineConnectionMode(
    serverConfig: PlaygroundServerConfig
  ): "server-side" | "client-side" | "proxy" {
    const { server } = serverConfig;

    // Remote servers always use server-side
    if (server.hostingType === "remote") {
      return "server-side";
    }

    // Local servers use client-side or proxy
    if (server.hostingType === "local") {
      // Check if proxy is configured
      if (serverConfig.localConfig?.proxyUrl) {
        return "proxy";
      }

      // Check if server supports HTTP/WebSocket for direct client connection
      if (
        server.connectionModes?.http?.enabled ||
        server.connectionModes?.websocket?.enabled
      ) {
        return "client-side";
      }

      // If no HTTP/WebSocket, user needs proxy
      return "proxy";
    }

    // "both" type - prefer remote endpoint if available
    if (server.httpEndpoint || server.websocketEndpoint) {
      return "server-side";
    }

    return "client-side";
  }

  /**
   * Connect to a server (client-side only)
   */
  async connectClientSide(
    serverConfig: PlaygroundServerConfig
  ): Promise<void> {
    const serverId = serverConfig.server.id;

    // Close existing connection
    await this.disconnectClientSide(serverId);

    try {
      const client = new MCPBrowserClient(serverConfig);
      await client.connect();

      this.browserClients.set(serverId, client);

      console.log(
        `[HybridMCP] Connected to ${serverConfig.server.name} (client-side)`
      );
    } catch (error) {
      console.error(
        `[HybridMCP] Failed to connect to ${serverConfig.server.name}:`,
        error
      );
      throw error;
    }
  }

  /**
   * Disconnect from a client-side server
   */
  async disconnectClientSide(serverId: string): Promise<void> {
    const client = this.browserClients.get(serverId);
    if (client) {
      await client.disconnect();
      this.browserClients.delete(serverId);
    }
  }

  /**
   * List tools from a server (client-side)
   */
  async listToolsClientSide(serverId: string): Promise<unknown[]> {
    const client = this.browserClients.get(serverId);
    if (!client) {
      throw new Error(`Server ${serverId} is not connected (client-side)`);
    }

    return client.listTools();
  }

  /**
   * Call a tool (client-side)
   */
  async callToolClientSide(
    serverId: string,
    toolName: string,
    args: Record<string, unknown>
  ): Promise<ToolCallResult> {
    const client = this.browserClients.get(serverId);
    if (!client) {
      throw new Error(`Server ${serverId} is not connected (client-side)`);
    }

    const startTime = Date.now();
    const result = await client.callTool(toolName, args);
    const duration = Date.now() - startTime;

    return {
      ...result,
      duration,
    };
  }

  /**
   * Disconnect all client-side connections
   */
  async disconnectAll(): Promise<void> {
    const disconnectPromises = Array.from(this.browserClients.keys()).map(
      (serverId) => this.disconnectClientSide(serverId)
    );

    await Promise.all(disconnectPromises);
    this.browserClients.clear();
  }

  /**
   * Check if a server is connected (client-side)
   */
  isConnectedClientSide(serverId: string): boolean {
    const client = this.browserClients.get(serverId);
    return client ? client.isConnected() : false;
  }

  /**
   * Get connection status for a server
   */
  getConnectionStatus(
    serverId: string
  ): "connected" | "disconnected" {
    return this.isConnectedClientSide(serverId) ? "connected" : "disconnected";
  }
}

// Singleton instance for use in components
let hybridManagerInstance: HybridMCPClientManager | null = null;

export function getHybridMCPManager(): HybridMCPClientManager {
  if (!hybridManagerInstance) {
    hybridManagerInstance = new HybridMCPClientManager();
  }
  return hybridManagerInstance;
}
