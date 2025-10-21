import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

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

interface UseCustomServersOptions {
  workspaceId?: string | null;
}

export function useCustomServers(
  options?: UseCustomServersOptions
): UseCustomServersReturn {
  const { status } = useSession();
  const [customServers, setCustomServers] = useState<CustomServer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomServers = async () => {
    // Don't fetch if user is not authenticated or still loading
    if (status === "loading" || status === "unauthenticated") {
      setCustomServers([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Build URL with optional workspaceId filter
      const url = new URL("/api/custom-servers", window.location.origin);
      if (options?.workspaceId) {
        url.searchParams.set("workspaceId", options.workspaceId);
      }

      console.log(
        "🔍 Fetching custom servers for workspace:",
        options?.workspaceId || "all"
      );
      const response = await fetch(url.toString());

      if (response.status === 401) {
        console.warn("Custom server fetch skipped: unauthenticated user");
        setCustomServers([]);
        setIsLoading(false);
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Failed to fetch custom servers: ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("📦 Custom servers API response:", data);

      // API returns { success: true, data: [...], count: N }
      // Handle both data.data and data.servers for backwards compatibility
      setCustomServers(data.data || data.servers || []);
    } catch (err) {
      console.error("❌ Error fetching custom servers:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch custom servers"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomServers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options?.workspaceId, status]); // Re-fetch when workspace or session status changes

  return {
    customServers,
    isLoading,
    error,
    refetch: fetchCustomServers,
  };
}
