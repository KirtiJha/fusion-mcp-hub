import { useState, useEffect, useCallback } from "react";
import {
  WorkflowTemplate,
  CompositionAnalysis,
  ServerCompatibility,
  ProjectProfile,
  CompositionUIState,
  CompositionServer,
  WorkflowConnection,
  ProjectType,
} from "@/types/composition";

// Hook for managing workflow templates
export function useWorkflowTemplates() {
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/composition/templates");
      const result = await response.json();

      if (result.success) {
        setTemplates(result.data);
        setError(null);
      } else {
        setError(result.error || "Failed to fetch templates");
      }
    } catch {
      setError("Network error while fetching templates");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createTemplate = useCallback(
    async (
      name: string,
      description: string,
      category: string,
      servers: CompositionServer[],
      connections: WorkflowConnection[]
    ) => {
      try {
        const response = await fetch("/api/composition/templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            description,
            category,
            servers,
            connections,
          }),
        });

        const result = await response.json();

        if (result.success) {
          setTemplates((prev) => [...prev, result.data]);
          return result.data;
        } else {
          throw new Error(result.error || "Failed to create template");
        }
      } catch (error) {
        throw error;
      }
    },
    []
  );

  const getTemplate = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/composition/templates/${id}`);
      const result = await response.json();

      if (result.success) {
        return result.data;
      } else {
        throw new Error(result.error || "Template not found");
      }
    } catch (error) {
      throw error;
    }
  }, []);

  const getTemplatesByCategory = useCallback(
    (category: string) => {
      return templates.filter((template) => template.category === category);
    },
    [templates]
  );

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  return {
    templates,
    isLoading,
    error,
    fetchTemplates,
    createTemplate,
    getTemplate,
    getTemplatesByCategory,
  };
}

// Hook for server compatibility analysis
export function useServerCompatibility() {
  const [compatibility, setCompatibility] =
    useState<ServerCompatibility | null>(null);
  const [analysis, setAnalysis] = useState<CompositionAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAnalyzedServers, setLastAnalyzedServers] = useState<string>("");

  const analyzeCompatibility = useCallback(
    async (serverIds: string[]) => {
      // Prevent duplicate calls for the same server combination
      const serverKey = serverIds.sort().join(",");
      if (serverKey === lastAnalyzedServers) {
        return analysis;
      }

      try {
        setIsAnalyzing(true);
        setError(null);
        setLastAnalyzedServers(serverKey);

        const response = await fetch("/api/composition/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ serverIds }),
        });

        const result = await response.json();

        if (result.success) {
          setAnalysis(result.data);
          return result.data;
        } else {
          setError(result.error || "Analysis failed");
          return null;
        }
      } catch {
        setError("Network error during analysis");
        return null;
      } finally {
        setIsAnalyzing(false);
      }
    },
    [lastAnalyzedServers, analysis]
  );

  const getServerCompatibility = useCallback(async (serverId: string) => {
    try {
      const response = await fetch(
        `/api/composition/compatibility/${serverId}`
      );
      const result = await response.json();

      if (result.success) {
        setCompatibility(result.data);
        return result.data;
      } else {
        throw new Error(result.error || "Failed to fetch compatibility");
      }
    } catch (error) {
      setError("Failed to fetch server compatibility");
      throw error;
    }
  }, []);

  const clearAnalysis = useCallback(() => {
    setAnalysis(null);
    setCompatibility(null);
    setError(null);
    setLastAnalyzedServers("");
  }, []);

  return {
    compatibility,
    analysis,
    isAnalyzing,
    error,
    analyzeCompatibility,
    getServerCompatibility,
    clearAnalysis,
  };
}

// Hook for project profiles
export function useProjectProfiles(workspaceId?: string | null) {
  const [profiles, setProfiles] = useState<ProjectProfile[]>([]);
  const [currentProfile, setCurrentProfile] = useState<ProjectProfile | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch profiles on mount or when workspace changes
  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        setIsLoading(true);

        // Build URL with optional workspace filter
        const url = new URL(
          "/api/composition/profiles",
          window.location.origin
        );
        if (workspaceId) {
          url.searchParams.set("workspaceId", workspaceId);
        }

        console.log(
          "🔍 Fetching profiles for workspace:",
          workspaceId || "all"
        );
        const response = await fetch(url.toString());
        const result = await response.json();

        if (result.success) {
          console.log("📦 Profiles API response:", result.data);
          setProfiles(result.data || []);
        } else {
          console.error("❌ Failed to fetch profiles:", result.error);
        }
      } catch (error) {
        console.error("❌ Error fetching profiles:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfiles();
  }, [workspaceId]); // Re-fetch when workspace changes

  const createProfile = useCallback(
    async (
      name: string,
      description: string,
      type: ProjectType,
      servers: CompositionServer[]
    ) => {
      try {
        setIsLoading(true);
        const response = await fetch("/api/composition/profiles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            description,
            type,
            servers,
          }),
        });

        const result = await response.json();

        if (result.success) {
          const newProfile = result.data;
          setProfiles((prev) => [...prev, newProfile]);
          setCurrentProfile(newProfile);
          return newProfile;
        } else {
          throw new Error(result.error || "Failed to create profile");
        }
      } catch (error) {
        setError("Failed to create project profile");
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const updateProfile = useCallback(
    (profile: ProjectProfile) => {
      setProfiles((prev) =>
        prev.map((p) => (p.id === profile.id ? profile : p))
      );
      if (currentProfile?.id === profile.id) {
        setCurrentProfile(profile);
      }
    },
    [currentProfile]
  );

  const deleteProfile = useCallback(
    async (profileId: string) => {
      try {
        setIsLoading(true);
        const response = await fetch(`/api/composition/profiles/${profileId}`, {
          method: "DELETE",
        });

        const result = await response.json();

        if (result.success) {
          setProfiles((prev) => prev.filter((p) => p.id !== profileId));
          if (currentProfile?.id === profileId) {
            setCurrentProfile(null);
          }
          return true;
        } else {
          throw new Error(result.error || "Failed to delete profile");
        }
      } catch (error) {
        setError("Failed to delete project profile");
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [currentProfile]
  );

  const selectProfile = useCallback(
    (profileId: string) => {
      const profile = profiles.find((p) => p.id === profileId);
      setCurrentProfile(profile || null);
    },
    [profiles]
  );

  return {
    profiles,
    currentProfile,
    isLoading,
    error,
    createProfile,
    updateProfile,
    deleteProfile,
    selectProfile,
    setCurrentProfile,
  };
}

// Hook for composition UI state management
export function useCompositionUI() {
  const [uiState, setUIState] = useState<CompositionUIState>({
    selectedServers: [],
    currentTemplate: undefined,
    analysisResults: undefined,
    isAnalyzing: false,
    viewMode: "grid",
    filters: {
      categories: [],
      complexity: [],
      tags: [],
      popularity: { min: 0, max: 100 },
      official: false,
    },
    searchQuery: "",
  });

  const updateUIState = useCallback((updates: Partial<CompositionUIState>) => {
    setUIState((prev) => ({ ...prev, ...updates }));
  }, []);

  const addServer = useCallback((server: CompositionServer) => {
    setUIState((prev) => ({
      ...prev,
      selectedServers: [...prev.selectedServers, server],
    }));
  }, []);

  const removeServer = useCallback((serverId: string) => {
    setUIState((prev) => ({
      ...prev,
      selectedServers: prev.selectedServers.filter(
        (s) => s.serverId !== serverId
      ),
    }));
  }, []);

  const updateServer = useCallback(
    (serverId: string, updates: Partial<CompositionServer>) => {
      setUIState((prev) => ({
        ...prev,
        selectedServers: prev.selectedServers.map((s) =>
          s.serverId === serverId ? { ...s, ...updates } : s
        ),
      }));
    },
    []
  );

  const clearServers = useCallback(() => {
    setUIState((prev) => ({
      ...prev,
      selectedServers: [],
      currentTemplate: undefined,
      analysisResults: undefined,
    }));
  }, []);

  const applyTemplate = useCallback((template: WorkflowTemplate) => {
    setUIState((prev) => ({
      ...prev,
      selectedServers: template.servers,
      currentTemplate: template,
    }));
  }, []);

  const updateFilters = useCallback(
    (filters: Partial<CompositionUIState["filters"]>) => {
      setUIState((prev) => ({
        ...prev,
        filters: { ...prev.filters, ...filters },
      }));
    },
    []
  );

  const setSearchQuery = useCallback((query: string) => {
    setUIState((prev) => ({ ...prev, searchQuery: query }));
  }, []);

  const setViewMode = useCallback((mode: "grid" | "flow" | "list") => {
    setUIState((prev) => ({ ...prev, viewMode: mode }));
  }, []);

  const setSelectedServers = useCallback((servers: CompositionServer[]) => {
    setUIState((prev) => ({ ...prev, selectedServers: servers }));
  }, []);

  return {
    uiState,
    updateUIState,
    addServer,
    removeServer,
    updateServer,
    clearServers,
    applyTemplate,
    updateFilters,
    setSearchQuery,
    setViewMode,
    setSelectedServers,
  };
}

// Combined hook for the entire composition engine
export function useCompositionEngine(workspaceId?: string | null) {
  const templates = useWorkflowTemplates();
  const compatibility = useServerCompatibility();
  const profiles = useProjectProfiles(workspaceId);
  const ui = useCompositionUI();

  return {
    templates,
    compatibility,
    profiles,
    ui,
  };
}
