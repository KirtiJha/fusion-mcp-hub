import { useState, useEffect } from 'react';
import type { MCPServerDocument } from '@/types/community';

interface ApiResponse {
  success: boolean;
  data: MCPServerDocument[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  };
  count: number;
}

export function useServers() {
  const [servers, setServers] = useState<MCPServerDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchServers() {
      try {
        setIsLoading(true);
        const response = await fetch("/api/servers");

        if (!response.ok) {
          throw new Error("Failed to fetch servers");
        }

        const data: ApiResponse = await response.json();

        if (data.success) {
          setServers(data.data);
        } else {
          throw new Error("API returned error");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
        console.error("Error fetching servers:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchServers();
  }, []);

  return { servers, isLoading, error };
}
