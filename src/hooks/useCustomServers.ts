import { useState, useEffect } from "react";

interface CustomServer {
  _id?: string;
  id: string;
  name: string;
  description: string;
  category: string | null;
  icon: string | null;
  color: string | null;
  selectedServers: Array<{
    serverId: string;
    serverName: string;
    tools: Array<{
      name: string;
      description: string;
      parameters?: string[];
      example?: string;
      serverId?: string;
      serverName?: string;
    }>;
    endpoint: string;
    isLocal: boolean;
  }>;
  deploymentConfig: {
    type: "local" | "remote";
    port: number;
    bridgePort: number;
    healthEndpoint: string;
    toolsEndpoint: string;
  };
  status: string;
  createdAt: string;
  updatedAt: string;
  serverUrl: string;
  healthEndpoint: string;
  toolsEndpoint: string;
  mcpConfig: Record<string, unknown>;
  serverCode?: string;
  packageJson?: string;
}

interface UseCustomServersReturn {
  customServers: CustomServer[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useCustomServers(): UseCustomServersReturn {
  const [customServers, setCustomServers] = useState<CustomServer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomServers = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await fetch("/api/custom-servers");
      
      if (!response.ok) {
        throw new Error(`Failed to fetch custom servers: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('Custom servers API response:', data); // Debug log
      setCustomServers(data.servers || []);
    } catch (err) {
      console.error("Error fetching custom servers:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch custom servers");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomServers();
  }, []);

  return {
    customServers,
    isLoading,
    error,
    refetch: fetchCustomServers,
  };
}