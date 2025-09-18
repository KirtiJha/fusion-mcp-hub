'use client';

import { createContext, useContext, useCallback, useState, useEffect, ReactNode } from 'react';
import { MCPConnection, MCPServerInfo, MCPToolExecution, MCPToolResponse } from '@/types/mcp';
import { mcpService } from '@/services/mcpService';

interface MCPContextValue {
  connections: MCPConnection[];
  serverInfos: Record<string, MCPServerInfo>;
  executions: MCPToolExecution[];
  loading: boolean;
  connect: (serverId: string, endpoint: string) => Promise<MCPConnection>;
  disconnect: (connectionId: string) => Promise<void>;
  executeTool: (connectionId: string, toolName: string, parameters: Record<string, unknown>) => Promise<MCPToolResponse>;
  getConnection: (serverId: string) => MCPConnection | null;
  getServerInfo: (serverId: string) => MCPServerInfo | null;
  isConnected: (serverId: string) => boolean;
  clearExecutions: () => void;
  serverInfo: null; // Deprecated - for backward compatibility
}

const MCPContext = createContext<MCPContextValue | null>(null);

interface MCPProviderProps {
  children: ReactNode;
}

export function MCPProvider({ children }: MCPProviderProps) {
  const [connections, setConnections] = useState<MCPConnection[]>([]);
  const [serverInfos, setServerInfos] = useState<Record<string, MCPServerInfo>>({});
  const [executions, setExecutions] = useState<MCPToolExecution[]>([]);
  const [loading, setLoading] = useState(false);

  // Debug: log state changes
  useEffect(() => {
    console.log('MCPProvider - Connections state changed:', connections);
  }, [connections]);

  useEffect(() => {
    console.log('MCPProvider - ServerInfos state changed:', serverInfos);
  }, [serverInfos]);

  useEffect(() => {
    console.log('MCPProvider - Executions state changed:', executions);
  }, [executions]);

  // Connect to an MCP server
  const connect = useCallback(async (serverId: string, endpoint: string) => {
    setLoading(true);
    try {
      const connection = await mcpService.connect(serverId, endpoint);
      console.log('MCPProvider - Setting connection in state:', connection);
      
      setConnections(prev => {
        const newConnections = [...prev.filter(c => c.serverId !== serverId), connection];
        console.log('MCPProvider - Updated connections state:', newConnections);
        return newConnections;
      });
      
      // Get server info after successful connection
      console.log('MCPProvider - Connection established, loading tools...');
      
      try {
        // Wait a bit to ensure connection is stable
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const info = await mcpService.getServerInfo(connection.id);
        console.log('MCPProvider - Setting server info in state:', { connectionId: connection.id, info });
        
        setServerInfos(prev => {
          const newServerInfos = { ...prev, [connection.id]: info };
          console.log('MCPProvider - Updated serverInfos state:', newServerInfos);
          return newServerInfos;
        });
        
        console.log('MCPProvider - Server info loaded successfully:', info.tools?.length, 'tools');
        console.log('MCPProvider - Connection ID mapping:', { serverId, connectionId: connection.id, toolsCount: info.tools?.length });
      } catch (infoError) {
        console.warn('MCPProvider - Failed to load server info:', infoError);
        // Still mark connection as successful even if tool loading fails
        setServerInfos(prev => ({ ...prev, [connection.id]: {
          name: "Unknown Server",
          version: "1.0.0",
          capabilities: {},
          tools: [],
        }}));
      }
      
      setLoading(false);
      return connection;
    } catch (error) {
      const errorConnection: MCPConnection = {
        id: `${serverId}-error-${Date.now()}`,
        serverId,
        status: 'error',
        endpoint,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      setConnections(prev => [...prev.filter(c => c.serverId !== serverId), errorConnection]);
      setLoading(false);
      throw error;
    }
  }, []);

  // Disconnect from an MCP server
  const disconnect = useCallback(async (connectionId: string) => {
    try {
      await mcpService.disconnect(connectionId);
      setConnections(prev => prev.filter(c => c.id !== connectionId));
      setServerInfos(prev => {
        const newInfos = { ...prev };
        delete newInfos[connectionId];
        return newInfos;
      });
      setExecutions([]);
    } catch (error) {
      console.error('MCPProvider - Failed to disconnect:', error);
    }
  }, []);

  // Execute a tool
  const executeTool = useCallback(async (connectionId: string, toolName: string, parameters: Record<string, unknown>) => {
    const execution: MCPToolExecution = {
      id: `exec-${Date.now()}`,
      toolName,
      parameters: parameters as Record<string, string | number | boolean | string[] | Record<string, unknown>>,
      timestamp: new Date(),
      status: 'pending',
    };

    console.log('MCPProvider - Adding execution to state:', execution);
    setExecutions(prev => {
      const newExecutions = [execution, ...prev];
      console.log('MCPProvider - Updated executions state (before API call):', newExecutions);
      return newExecutions;
    });

    try {
      const result = await mcpService.executeTool(connectionId, toolName, parameters as Record<string, string | number | boolean | string[] | Record<string, unknown>>);
      console.log('MCPProvider - Tool execution completed, updating state:', { executionId: execution.id, result });
      
      setExecutions(prev => {
        const updated = prev.map(e => 
          e.id === execution.id 
            ? { ...e, status: 'success' as const, response: result }
            : e
        );
        console.log('MCPProvider - Updated executions state (after success):', updated);
        return updated;
      });
      return result;
    } catch (error) {
      console.log('MCPProvider - Tool execution failed, updating state:', { executionId: execution.id, error });
      
      setExecutions(prev => {
        const updated = prev.map(e => 
          e.id === execution.id 
            ? { ...e, status: 'error' as const, error: error instanceof Error ? error.message : 'Unknown error' }
            : e
        );
        console.log('MCPProvider - Updated executions state (after error):', updated);
        return updated;
      });
      throw error;
    }
  }, []);

  // Get connection by server ID
  const getConnection = useCallback((serverId: string): MCPConnection | null => {
    const connection = connections.find(c => c.serverId === serverId) || null;
    console.log('MCPProvider - getConnection debug:', { serverId, connection, allConnections: connections });
    return connection;
  }, [connections]);

  // Check connection status
  const isConnected = useCallback((serverId: string) => {
    const connection = getConnection(serverId);
    return connection?.status === 'connected' && mcpService.getConnectionStatus(connection.id) === 'connected';
  }, [getConnection]);

  // Get server info by server ID
  const getServerInfo = useCallback((serverId: string): MCPServerInfo | null => {
    console.log('MCPProvider - getServerInfo debug - serverId:', serverId);
    console.log('MCPProvider - getServerInfo debug - all connections:', connections);
    console.log('MCPProvider - getServerInfo debug - all serverInfos keys:', Object.keys(serverInfos));
    
    // Find the connection first
    const connection = connections.find(c => c.serverId === serverId);
    if (!connection) {
      console.log('MCPProvider - No connection found for serverId:', serverId);
      return null;
    }
    
    const serverInfo = serverInfos[connection.id] || null;
    console.log('MCPProvider - Found serverInfo:', { connectionId: connection.id, serverInfo, toolsCount: serverInfo?.tools?.length });
    return serverInfo;
  }, [connections, serverInfos]);

  // Clear all executions
  const clearExecutions = useCallback(() => {
    setExecutions([]);
  }, []);

  const value: MCPContextValue = {
    connections,
    serverInfos,
    executions,
    loading,
    connect,
    disconnect,
    executeTool,
    getConnection,
    getServerInfo,
    isConnected,
    clearExecutions,
    serverInfo: null, // Deprecated
  };

  return (
    <MCPContext.Provider value={value}>
      {children}
    </MCPContext.Provider>
  );
}

export function useMCPConnection() {
  const context = useContext(MCPContext);
  if (!context) {
    throw new Error('useMCPConnection must be used within an MCPProvider');
  }
  return context;
}