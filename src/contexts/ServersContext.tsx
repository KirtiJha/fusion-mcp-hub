"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { MCPServer } from "@/types/community";

interface ServersContextType {
  servers: MCPServer[];
  isLoading: boolean;
  error: string | null;
  refetchServers: () => Promise<void>;
  getServerById: (id: string) => MCPServer | undefined;
  searchServers: (query: string) => MCPServer[];
  filterServersByCategory: (category: string) => MCPServer[];
}

const ServersContext = createContext<ServersContextType | undefined>(undefined);

export function ServersProvider({ children }: { children: React.ReactNode }) {
  const [servers, setServers] = useState<MCPServer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/servers?limit=100");

      if (!response.ok) {
        throw new Error("Failed to fetch servers");
      }

      const data = await response.json();

      if (data.success) {
        setServers(data.data);
      } else {
        throw new Error(data.error || "Failed to fetch servers");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(errorMessage);
      console.error("Error fetching servers:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServers();
  }, [fetchServers]);

  const getServerById = useCallback(
    (id: string) => {
      return servers.find((server) => server.id === id);
    },
    [servers]
  );

  const searchServers = useCallback(
    (query: string) => {
      if (!query.trim()) return servers;

      const lowerQuery = query.toLowerCase();
      return servers.filter(
        (server) =>
          server.name.toLowerCase().includes(lowerQuery) ||
          server.description.toLowerCase().includes(lowerQuery) ||
          server.tags?.some((tag) => tag.toLowerCase().includes(lowerQuery)) ||
          server.category.toLowerCase().includes(lowerQuery)
      );
    },
    [servers]
  );

  const filterServersByCategory = useCallback(
    (category: string) => {
      if (category === "all") return servers;
      return servers.filter((server) => server.category === category);
    },
    [servers]
  );

  const value: ServersContextType = {
    servers,
    isLoading,
    error,
    refetchServers: fetchServers,
    getServerById,
    searchServers,
    filterServersByCategory,
  };

  return (
    <ServersContext.Provider value={value}>{children}</ServersContext.Provider>
  );
}

export function useServersContext() {
  const context = useContext(ServersContext);
  if (context === undefined) {
    throw new Error("useServersContext must be used within a ServersProvider");
  }
  return context;
}
