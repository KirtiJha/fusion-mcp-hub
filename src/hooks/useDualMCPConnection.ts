import { useState, useCallback } from "react";
import { mcpService } from "@/services/mcpService";
import { httpMCPService } from "@/services/httpMCPService";
import { MCPConnection, MCPServerInfo, MCPToolResponse } from "@/types/mcp";

interface DualMCPConnection {
  // Connection management
  connect: (
    serverId: string,
    endpoint: string,
    type?: "websocket" | "http"
  ) => Promise<MCPConnection>;
  disconnect: (
    connectionId: string,
    type?: "websocket" | "http"
  ) => Promise<void>;

  // Connection status
  getConnection: (serverId: string) => MCPConnection | null;
  isConnected: (serverId: string) => boolean;
  getConnectionType: (serverId: string) => "websocket" | "http" | null;

  // Server info
  getServerInfo: (serverId: string) => MCPServerInfo | null;

  // Tool execution
  executeTool: (
    connectionId: string,
    toolName: string,
    parameters: Record<string, unknown>
  ) => Promise<MCPToolResponse>;

  // State
  loading: boolean;
  connections: MCPConnection[];
  serverInfos: Record<string, MCPServerInfo>;
}

export function useDualMCPConnection(): DualMCPConnection {
  const [loading, setLoading] = useState(false);
  const [connections, setConnections] = useState<MCPConnection[]>([]);
  const [serverInfos, setServerInfos] = useState<Record<string, MCPServerInfo>>(
    {}
  );
  const [connectionTypes, setConnectionTypes] = useState<
    Record<string, "websocket" | "http">
  >({});

  const detectConnectionType = (endpoint: string): "websocket" | "http" => {
    try {
      const url = new URL(endpoint);
      if (url.protocol === "ws:" || url.protocol === "wss:") {
        return "websocket";
      } else if (url.protocol === "http:" || url.protocol === "https:") {
        return "http";
      }
    } catch {
      // If URL parsing fails, assume WebSocket for backward compatibility
      return "websocket";
    }
    return "websocket";
  };

  const connect = useCallback(
    async (serverId: string, endpoint: string, type?: "websocket" | "http") => {
      setLoading(true);
      try {
        const connectionType = type || detectConnectionType(endpoint);

        let connection: MCPConnection;
        let serverInfo: MCPServerInfo;

        if (connectionType === "http") {
          connection = await httpMCPService.connect(serverId, endpoint);
          serverInfo = await httpMCPService.getServerInfo(connection.id);
        } else {
          connection = await mcpService.connect(serverId, endpoint);
          serverInfo = await mcpService.getServerInfo(connection.id);
        }

        // Store connection type
        setConnectionTypes((prev) => ({
          ...prev,
          [serverId]: connectionType,
        }));

        // Update state
        setConnections((prev) => {
          const existing = prev.findIndex((c) => c.serverId === serverId);
          if (existing >= 0) {
            const updated = [...prev];
            updated[existing] = connection;
            return updated;
          }
          return [...prev, connection];
        });

        setServerInfos((prev) => ({
          ...prev,
          [connection.id]: serverInfo,
        }));

        return connection;
      } catch (error) {
        console.error("Connection failed:", error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const disconnect = useCallback(
    async (connectionId: string, type?: "websocket" | "http") => {
      const connection = connections.find((c) => c.id === connectionId);
      if (!connection) return;

      const connectionType =
        type || connectionTypes[connection.serverId] || "websocket";

      try {
        if (connectionType === "http") {
          await httpMCPService.disconnect(connectionId);
        } else {
          await mcpService.disconnect(connectionId);
        }

        // Remove from state
        setConnections((prev) => prev.filter((c) => c.id !== connectionId));
        setServerInfos((prev) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [connectionId]: _removed, ...rest } = prev;
          return rest;
        });
        setConnectionTypes((prev) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { [connection.serverId]: _removed, ...rest } = prev;
          return rest;
        });
      } catch (error) {
        console.error("Disconnect failed:", error);
        throw error;
      }
    },
    [connections, connectionTypes]
  );

  const getConnection = useCallback(
    (serverId: string) => {
      return connections.find((c) => c.serverId === serverId) || null;
    },
    [connections]
  );

  const isConnected = useCallback(
    (serverId: string) => {
      const connection = getConnection(serverId);
      return connection?.status === "connected";
    },
    [getConnection]
  );

  const getConnectionType = useCallback(
    (serverId: string) => {
      return connectionTypes[serverId] || null;
    },
    [connectionTypes]
  );

  const getServerInfo = useCallback(
    (serverId: string) => {
      const connection = getConnection(serverId);
      if (!connection) return null;
      return serverInfos[connection.id] || null;
    },
    [getConnection, serverInfos]
  );

  const executeTool = useCallback(
    async (
      connectionId: string,
      toolName: string,
      parameters: Record<string, unknown>
    ) => {
      const connection = connections.find((c) => c.id === connectionId);
      if (!connection) {
        throw new Error("Connection not found");
      }

      const connectionType =
        connectionTypes[connection.serverId] || "websocket";

      if (connectionType === "http") {
        return await httpMCPService.executeTool(
          connectionId,
          toolName,
          parameters
        );
      } else {
        // Cast to expected type for WebSocket service
        const wsParameters = parameters as Record<
          string,
          string | number | boolean | Record<string, unknown> | string[]
        >;
        return await mcpService.executeTool(
          connectionId,
          toolName,
          wsParameters
        );
      }
    },
    [connections, connectionTypes]
  );

  return {
    connect,
    disconnect,
    getConnection,
    isConnected,
    getConnectionType,
    getServerInfo,
    executeTool,
    loading,
    connections,
    serverInfos,
  };
}
