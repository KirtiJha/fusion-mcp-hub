"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { MotionDiv,AnimatePresence } from "@/lib/motion";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sparkles,
  Search,
  Filter,
  Grid3X3,
  List,
  Settings,
  Save,
  Download,
  Zap,
  Users,
  Wand2,
  Info,
  ArrowRight,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";
import Link from "next/link";
import { WorkflowTemplateCard } from "@/components/composition/WorkflowTemplateCard";
import { TemplateFormModal } from "@/components/composition/TemplateFormModal";
import { FilterPanel } from "@/components/composition/FilterPanel";
import { ServerSelection } from "@/components/composition/ServerSelection";
import { WorkflowPreview } from "@/components/composition/WorkflowPreview";
import { IntentCapture } from "@/components/composition/IntentCapture";
import { WorkflowAnalysisResults } from "@/components/composition/WorkflowAnalysisResults";
import { WorkflowGenerationSuccess } from "@/components/composition/WorkflowGenerationSuccess";
import { SaveProfileDialog } from "@/components/composition/SaveProfileDialog";
import { SaveServerConfigDialog } from "@/components/composition/SaveServerConfigDialog";
import { ServerConfigurationModal } from "@/components/composition/ServerConfigurationModal";
import { useCompositionEngine } from "@/hooks/useComposition";
import { useServers } from "@/hooks/useServers";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { MCPServer } from "@/types/community";
import { CompositionServer, WorkflowTemplate } from "@/types/composition";
import type {
  WorkflowIntent,
  ToolRecommendation,
  GeneratedWorkflow,
} from "@/services/workflowAnalysisService";
import {
  checkMCPServerConfiguration,
  type ServerConfigStatus,
  saveMCPConfig,
  loadMCPConfig,
  parseMCPJsonFile,
} from "@/lib/mcp-client-checker";
import { toast } from "sonner";

export default function SmartCompositionPage() {
  const { data: session } = useSession();
  const { currentWorkspace } = useWorkspaceContext();
  const { templates, compatibility, profiles, ui } = useCompositionEngine(
    currentWorkspace?.id
  );
  const { analyzeCompatibility, clearAnalysis } = compatibility;
  const { servers } = useServers();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("intent");
  const [selectedTemplate, setSelectedTemplate] =
    useState<WorkflowTemplate | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [favoriteTemplates, setFavoriteTemplates] = useState<Set<string>>(
    new Set()
  );
  const { selectedServers } = ui.uiState;

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Dialog states
  const [showSaveProfileDialog, setShowSaveProfileDialog] = useState(false);
  const [showServerConfigDialog, setShowServerConfigDialog] = useState(false);
  const [showWorkflowServerConfigDialog, setShowWorkflowServerConfigDialog] =
    useState(false);
  const [showServerConfigModal, setShowServerConfigModal] = useState(false);
  const [showTemplateFormModal, setShowTemplateFormModal] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [editingTemplate, setEditingTemplate] =
    useState<WorkflowTemplate | null>(null);
  const [serverConfigStatuses, setServerConfigStatuses] = useState<
    ServerConfigStatus[]
  >([]);
  const [pendingConfigAction, setPendingConfigAction] = useState<
    "manual" | "workflow" | null
  >(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [existingServers, setExistingServers] = useState<
    Array<{ name: string }>
  >([]);
  const [pendingWorkflowServerIds, setPendingWorkflowServerIds] = useState<
    string[]
  >([]);

  // MCP Config state
  const [mcpConfigLoaded, setMcpConfigLoaded] = useState(false);

  // Check if MCP config is loaded on mount
  useEffect(() => {
    const config = loadMCPConfig();
    setMcpConfigLoaded(!!config);
  }, []);

  // Workflow analysis state
  const [workflowIntent, setWorkflowIntent] = useState<WorkflowIntent | null>(
    null
  );
  const [workflowRecommendations, setWorkflowRecommendations] = useState<
    ToolRecommendation[]
  >([]);
  const [generatedWorkflow, setGeneratedWorkflow] =
    useState<GeneratedWorkflow | null>(null);
  const [isAnalyzingIntent, setIsAnalyzingIntent] = useState(false);
  const [isGeneratingServer, setIsGeneratingServer] = useState(false);
  const [generatedServerData, setGeneratedServerData] = useState<{
    id?: string;
    _id?: string;
    name?: string;
    mcpConfig?: Record<string, unknown>;
    metadata?: {
      totalTools?: number;
      totalServers?: number;
      complexity?: string;
      estimatedTime?: string;
    };
  } | null>(null);

  // Handle workflow intent analysis
  const handleAnalyzeIntent = async (description: string) => {
    setIsAnalyzingIntent(true);
    try {
      const response = await fetch("/api/composition/workflow/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });

      const result = await response.json();

      if (result.success) {
        setWorkflowIntent(result.data.intent);
        setWorkflowRecommendations(result.data.recommendations);
        setGeneratedWorkflow(result.data.workflow);
        setActiveTab("workflow-builder");
        toast.success("Workflow analyzed successfully!");
      } else {
        toast.error(result.error || "Failed to analyze workflow");
      }
    } catch (error) {
      console.error("Error analyzing intent:", error);
      toast.error("Failed to analyze workflow intent");
    } finally {
      setIsAnalyzingIntent(false);
    }
  };

  // Handle workflow server generation - check configuration first
  const handleGenerateWorkflow = async (selectedServerIds: string[]) => {
    if (!workflowIntent || !generatedWorkflow) return;

    try {
      // Step 1: Check if all selected servers are configured
      const serverConfigs = workflowRecommendations
        .filter((rec) => selectedServerIds.includes(rec.serverId))
        .map((rec) => ({
          id: rec.serverId,
          name: rec.serverName,
        }));

      const { serverStatuses, allConfigured, configLoaded } =
        await checkMCPServerConfiguration(serverConfigs);

      if (!configLoaded) {
        // No config uploaded - show modal to prompt upload
        setServerConfigStatuses(serverStatuses);
        setPendingConfigAction("workflow");
        setPendingWorkflowServerIds(selectedServerIds);
        setShowServerConfigModal(true);
        return;
      }

      if (!allConfigured) {
        // Show configuration modal with missing servers
        setServerConfigStatuses(serverStatuses);
        setPendingConfigAction("workflow");
        setPendingWorkflowServerIds(selectedServerIds);
        setShowServerConfigModal(true);
        return;
      }

      // Step 2: Store selected server IDs for later use
      setPendingWorkflowServerIds(selectedServerIds);

      // Step 3: Fetch existing servers to check for duplicates
      const response = await fetch("/api/custom-servers");
      const result = await response.json();
      if (result.success && result.servers) {
        setExistingServers(
          result.servers.map((s: { name: string }) => ({ name: s.name }))
        );
      }

      // Step 4: Show server name dialog
      setShowWorkflowServerConfigDialog(true);
    } catch (error) {
      console.error("Error checking server configuration:", error);
      toast.error("Failed to validate server configuration");
    }
  };

  // Actually generate the workflow server after name confirmation
  const handleGenerateWorkflowConfirm = async (
    name: string,
    description: string
  ) => {
    if (
      !workflowIntent ||
      !generatedWorkflow ||
      pendingWorkflowServerIds.length === 0
    )
      return;

    setIsGeneratingServer(true);
    try {
      const response = await fetch("/api/composition/workflow/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: workflowIntent.rawDescription,
          selectedRecommendations: pendingWorkflowServerIds,
          workflowName: name,
          workflowDescription: description,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setGeneratedServerData(result.data);
        setActiveTab("success");
        toast.success("Workflow server generated successfully!");
        setPendingWorkflowServerIds([]); // Clear pending IDs
      } else {
        toast.error(result.error || "Failed to generate workflow server");
      }
    } catch (error) {
      console.error("Error generating workflow:", error);
      toast.error("Failed to generate workflow server");
    } finally {
      setIsGeneratingServer(false);
    }
  };

  // Handle configuration modal recheck
  const handleRecheckConfiguration = async () => {
    try {
      const serverConfigs =
        pendingConfigAction === "manual"
          ? ui.uiState.selectedServers.map((server) => ({
              id: server.serverId,
              name: server.serverName,
            }))
          : workflowRecommendations
              .filter((rec) => pendingWorkflowServerIds.includes(rec.serverId))
              .map((rec) => ({
                id: rec.serverId,
                name: rec.serverName,
              }));

      const { serverStatuses, allConfigured } =
        await checkMCPServerConfiguration(serverConfigs);
      setServerConfigStatuses(serverStatuses);

      if (allConfigured) {
        toast.success("All servers are now configured!");
      } else {
        toast.warning("Some servers are still not configured");
      }
    } catch (error) {
      console.error("Error rechecking configuration:", error);
      toast.error("Failed to recheck configuration");
    }
  };

  // Handle proceeding after configuration is complete
  const handleConfigurationComplete = async () => {
    setShowServerConfigModal(false);

    try {
      // Fetch existing servers for duplicate check
      const response = await fetch("/api/custom-servers");
      const result = await response.json();
      if (result.success && result.servers) {
        setExistingServers(
          result.servers.map((s: { name: string }) => ({ name: s.name }))
        );
      }

      // Show appropriate dialog based on action type
      if (pendingConfigAction === "manual") {
        setShowServerConfigDialog(true);
      } else if (pendingConfigAction === "workflow") {
        setShowWorkflowServerConfigDialog(true);
      }

      setPendingConfigAction(null);
    } catch (error) {
      console.error("Error proceeding after configuration:", error);
      toast.error("Failed to proceed");
    }
  };

  // Handle MCP config file upload
  const handleMCPConfigUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await file.text();
      const result = parseMCPJsonFile(content);

      if (!result.success || !result.config) {
        toast.error(result.error || "Failed to parse mcp.json");
        return;
      }

      // Save to sessionStorage
      saveMCPConfig(result.config);
      setMcpConfigLoaded(true);

      const serverCount = Object.keys(result.config.servers || {}).length;
      toast.success(
        `mcp.json loaded successfully! Found ${serverCount} servers.`
      );

      // Automatically recheck configuration after upload
      await handleRecheckConfiguration();
    } catch (error) {
      console.error("Error uploading mcp.json:", error);
      toast.error("Failed to read file");
    }

    // Reset input
    event.target.value = "";
  };

  // Handle download
  const handleDownloadServer = async () => {
    if (!generatedServerData?.id && !generatedServerData?._id) return;

    try {
      const serverId = generatedServerData.id || generatedServerData._id;
      const downloadUrl = `/api/custom-servers/${serverId}/download`;
      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(generatedServerData.name || "custom-server")
        .toLowerCase()
        .replace(/\s+/g, "-")}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Server package downloaded!");
    } catch (error) {
      console.error("Error downloading server:", error);
      toast.error("Failed to download server package");
    }
  };

  // Reset workflow
  const handleResetWorkflow = () => {
    setWorkflowIntent(null);
    setWorkflowRecommendations([]);
    setGeneratedWorkflow(null);
    setGeneratedServerData(null);
    setActiveTab("intent");
  };

  // Handle loading a saved profile
  const handleLoadProfile = (profileId: string) => {
    profiles.selectProfile(profileId);
    const profile = profiles.profiles.find((p) => p.id === profileId);

    if (profile) {
      // Load the profile's servers into the UI state
      ui.setSelectedServers(profile.servers);

      // Switch to the builder tab to show the loaded servers
      setActiveTab("builder");

      toast.success(`Loaded profile: ${profile.name}`);
    }
  };

  // Handle manual builder server generation
  const handleGenerateFromBuilder = async () => {
    if (ui.uiState.selectedServers.length === 0) {
      toast.error("Please select at least one server");
      return;
    }

    try {
      // Step 1: Check if all selected servers are configured in user's local mcp.json
      const serverConfigs = ui.uiState.selectedServers.map((server) => ({
        id: server.serverId,
        name: server.serverName,
      }));

      const { serverStatuses, allConfigured, configLoaded } =
        await checkMCPServerConfiguration(serverConfigs);

      if (!configLoaded) {
        // No config uploaded - show modal to prompt upload
        setServerConfigStatuses(serverStatuses);
        setPendingConfigAction("manual");
        setShowServerConfigModal(true);
        return;
      }

      if (!allConfigured) {
        // Show configuration modal with missing servers
        setServerConfigStatuses(serverStatuses);
        setPendingConfigAction("manual");
        setShowServerConfigModal(true);
        return;
      }

      // Step 2: All servers configured, proceed to fetch existing servers for duplicate check
      const response = await fetch("/api/custom-servers");
      const result = await response.json();
      if (result.success && result.servers) {
        setExistingServers(
          result.servers.map((s: { name: string }) => ({ name: s.name }))
        );
      }

      // Step 3: Show server name dialog
      setShowServerConfigDialog(true);
    } catch (error) {
      console.error("Error checking server configuration:", error);
      toast.error("Failed to validate server configuration");
    }
  };

  const handleGenerateServerConfirm = async (
    name: string,
    description: string
  ) => {
    setIsGeneratingServer(true);
    try {
      // Convert selected servers to the format expected by custom-servers API
      const selectedServersFormatted = ui.uiState.selectedServers.map(
        (server) => {
          const mcpServer = servers.find((s) => s.id === server.serverId);
          return {
            serverId: server.serverId,
            serverName: server.serverName,
            tools: server.selectedTools.map((toolName) => {
              const tool = mcpServer?.tools?.find(
                (t: { name: string }) => t.name === toolName
              );
              return {
                name: toolName,
                description: tool?.description || "",
                parameters: tool?.parameters || [],
                category: mcpServer?.category || "General",
                serverId: server.serverId,
                serverName: server.serverName,
              };
            }),
            endpoint: mcpServer?.defaultEndpoint || "",
            isLocal: true,
          };
        }
      );

      const customServerConfig = {
        name,
        description,
        category: "Custom Integration",
        icon: "⚡",
        color: "from-blue-500 to-purple-600",
        selectedServers: selectedServersFormatted,
        deploymentConfig: {
          type: "local" as const,
          port: 4000,
          bridgePort: 4001,
          healthEndpoint: "/health",
          toolsEndpoint: "/tools",
        },
      };

      const response = await fetch("/api/custom-servers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customServerConfig),
      });

      const result = await response.json();

      if (result.success) {
        setGeneratedServerData({
          id: result.data.serverId,
          _id: result.data.serverId,
          name: customServerConfig.name,
          mcpConfig: result.data.mcpConfig,
          metadata: {
            totalTools: selectedServersFormatted.reduce(
              (sum, s) => sum + s.tools.length,
              0
            ),
            totalServers: selectedServersFormatted.length,
            complexity: "medium",
            estimatedTime: "5 minutes",
          },
        });
        setActiveTab("success");
        toast.success("Custom server generated successfully!");
      } else {
        toast.error(result.error || "Failed to generate custom server");
      }
    } catch (error) {
      console.error("Error generating custom server:", error);
      toast.error("Failed to generate custom server");
    } finally {
      setIsGeneratingServer(false);
    }
  };

  // Memoize server IDs to prevent unnecessary rerenders
  const selectedServerIds = useMemo(
    () =>
      selectedServers
        .map((s) => s.serverId)
        .sort()
        .join(","),
    [selectedServers]
  );

  // Auto-analyze compatibility when servers change
  useEffect(() => {
    if (selectedServers.length > 1) {
      const serverIds = selectedServers.map((s) => s.serverId);
      analyzeCompatibility(serverIds);
    } else {
      clearAnalysis();
    }
    // Only rerun when the actual server IDs change (not the array reference)
  }, [selectedServerIds]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTemplateSelect = (template: WorkflowTemplate) => {
    // Normalize server IDs to match actual available servers
    const normalizeKey = (value?: string | null) =>
      value?.toLowerCase().replace(/[^a-z0-9]/g, "") ?? "";

    const normalizedServers = (template.servers || []).map((server, index) => {
      const templateIdKey = normalizeKey(server.serverId);
      const templateNameKey = normalizeKey(server.serverName);

      const matchedServer = servers.find((available) => {
        const availableIdKey = normalizeKey(available.id);
        const availableNameKey = normalizeKey(available.name);

        return (
          availableIdKey === templateIdKey ||
          availableIdKey === templateNameKey ||
          availableNameKey === templateIdKey ||
          availableNameKey === templateNameKey ||
          (templateIdKey &&
            (availableIdKey.includes(templateIdKey) ||
              availableNameKey.includes(templateIdKey))) ||
          (templateNameKey &&
            (availableIdKey.includes(templateNameKey) ||
              availableNameKey.includes(templateNameKey)))
        );
      });

      const resolvedId = matchedServer?.id ?? server.serverId;
      const resolvedName = matchedServer?.name ?? server.serverName;

      return {
        ...server,
        serverId: resolvedId,
        serverName: resolvedName,
        // Preserve alias from template, or use serverName if no alias
        alias: server.alias || resolvedName,
        position: server.position ?? {
          x: 100 + index * 150,
          y: 100,
        },
        selectedTools: server.selectedTools || [],
      };
    });

    const normalizedTemplate = {
      ...template,
      servers: normalizedServers,
    };

    ui.applyTemplate(normalizedTemplate);
    setSelectedTemplate(normalizedTemplate);
    setActiveTab("builder");
    // Don't show preview modal - load directly into builder
  };

  const handleTemplatePreview = (template: WorkflowTemplate) => {
    setSelectedTemplate(template);
    setShowPreview(true);
  };

  const handleEditTemplate = async (template: WorkflowTemplate) => {
    setEditingTemplate(template);
    setShowTemplateFormModal(true);
  };

  const handleDeleteTemplate = async (template: WorkflowTemplate) => {
    if (!confirm(`Are you sure you want to delete "${template.name}"?`)) {
      return;
    }

    try {
      const response = await fetch(
        `/api/composition/templates/${template.id}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (result.success) {
        toast.success("Template deleted successfully");
        // Refresh templates
        templates.fetchTemplates();
      } else {
        toast.error(result.error || "Failed to delete template");
      }
    } catch (error) {
      console.error("Error deleting template:", error);
      toast.error("Failed to delete template");
    }
  };

  const handleCategoryToggle = (category: string) => {
    const current = ui.uiState.filters.categories;
    const updated = current.includes(category)
      ? current.filter((c) => c !== category)
      : [...current, category];
    ui.updateUIState({
      filters: { ...ui.uiState.filters, categories: updated },
    });
  };

  const handleComplexityToggle = (complexity: string) => {
    const current = ui.uiState.filters.complexity;
    const updated = current.includes(complexity)
      ? current.filter((c) => c !== complexity)
      : [...current, complexity];
    ui.updateUIState({
      filters: { ...ui.uiState.filters, complexity: updated },
    });
  };

  const handleClearFilters = () => {
    ui.updateUIState({
      filters: {
        categories: [],
        complexity: [],
        tags: [],
        official: false,
        popularity: { min: 0, max: 1000 },
      },
    });
  };

  const handleServerAdd = (server: MCPServer, selectedTools?: string[]) => {
    const compositionServer: CompositionServer = {
      serverId: server.id,
      serverName: server.name,
      required: true,
      position: { x: 100, y: 100 },
      // Use provided tools or default to first 3 tools (reduced from 5 for minimal selection)
      selectedTools:
        selectedTools || server.tools.slice(0, 3).map((t) => t.name),
      alias: server.name,
    };
    ui.addServer(compositionServer);
    toast.success(
      `Added ${server.name} with ${compositionServer.selectedTools.length} tools`
    );
  };

  const handleServerRemove = (serverId: string) => {
    ui.removeServer(serverId);
  };

  const handleToolsUpdate = (serverId: string, selectedTools: string[]) => {
    const serverIndex = selectedServers.findIndex(
      (s) => s.serverId === serverId
    );
    if (serverIndex !== -1) {
      const updatedServers = [...selectedServers];
      updatedServers[serverIndex] = {
        ...updatedServers[serverIndex],
        selectedTools,
      };
      // Update UI state with new server list
      ui.uiState.selectedServers = updatedServers;
      toast.success(
        `Updated tools for ${updatedServers[serverIndex].serverName}`
      );
    }
  };

  const handleFavoriteToggle = (templateId: string) => {
    setFavoriteTemplates((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(templateId)) {
        newFavorites.delete(templateId);
      } else {
        newFavorites.add(templateId);
      }
      return newFavorites;
    });
  };

  const handleSaveProfile = async () => {
    if (ui.uiState.selectedServers.length === 0) return;
    setShowSaveProfileDialog(true);
  };

  const handleSaveProfileConfirm = async (
    name: string,
    description: string
  ) => {
    setIsSavingProfile(true);
    try {
      await profiles.createProfile(
        name,
        description,
        "custom",
        ui.uiState.selectedServers
      );
      toast.success("Profile saved successfully!");
    } catch (error) {
      console.error("Failed to save profile:", error);
      toast.error("Failed to save profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const filteredTemplates = templates.templates.filter((template) => {
    const matchesSearch =
      !ui.uiState.searchQuery ||
      template.name
        .toLowerCase()
        .includes(ui.uiState.searchQuery.toLowerCase()) ||
      template.description
        .toLowerCase()
        .includes(ui.uiState.searchQuery.toLowerCase()) ||
      template.tags.some((tag) =>
        tag.toLowerCase().includes(ui.uiState.searchQuery.toLowerCase())
      );

    const matchesCategory =
      ui.uiState.filters.categories.length === 0 ||
      ui.uiState.filters.categories.includes(template.category);

    const matchesComplexity =
      ui.uiState.filters.complexity.length === 0 ||
      ui.uiState.filters.complexity.includes(template.complexity);

    const matchesOfficial = !ui.uiState.filters.official || template.isOfficial;

    return (
      matchesSearch && matchesCategory && matchesComplexity && matchesOfficial
    );
  });

  const categories = Array.from(
    new Set(templates.templates.map((t) => t.category))
  );

  return (
    <div className="min-h-screen">
      <Navigation />

      <div className="relative">
        {/* Hero Section */}
        <section className="pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <MotionDiv
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <div className="inline-flex items-center px-4 py-2 bg-blue-500/10 rounded-full text-blue-400 text-sm mb-6">
                <Sparkles className="w-4 h-4 mr-2" />
                Smart Server Composition Engine
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Intelligent MCP Workflow
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {" "}
                  Builder
                </span>
              </h1>
              <p className="text-lg text-slate-300 max-w-3xl mx-auto">
                Create powerful development workflows by intelligently combining
                MCP servers. Get AI-powered recommendations, conflict detection,
                and ready-to-use templates.
              </p>
            </MotionDiv>

            {/* AI Configuration Info Banner */}
            {mounted && (
              <MotionDiv
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mb-8"
              >
                <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20 backdrop-blur-sm">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 mt-1">
                        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                          <Info className="w-5 h-5 text-blue-400" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-base font-semibold text-white mb-2 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-blue-400" />
                          AI-Powered Smart Composition
                        </h3>
                        <p className="text-sm text-slate-300 mb-3">
                          Smart Composition uses AI to analyze your workflow
                          requirements and recommend the best MCP servers and
                          tools. For optimal results, configure your preferred
                          LLM provider (OpenAI, Anthropic, WatsonX, or Azure
                          OpenAI) in Settings.
                        </p>
                        <Link href="/settings?tab=ai-config">
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-blue-500/10 border-blue-500/30 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/50 hover:text-blue-300"
                          >
                            <Settings className="w-4 h-4 mr-2" />
                            Configure AI Provider
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </MotionDiv>
            )}

            {/* Quick Stats */}
            <MotionDiv
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
            >
              <Card className="bg-slate-800/50 border-slate-700 text-center">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-white mb-1">
                    {templates.templates.length}
                  </div>
                  <div className="text-sm text-slate-400">
                    Workflow Templates
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 text-center">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-white mb-1">
                    {servers.length}
                  </div>
                  <div className="text-sm text-slate-400">
                    Available Servers
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 text-center">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-white mb-1">
                    {categories.length}
                  </div>
                  <div className="text-sm text-slate-400">Categories</div>
                </CardContent>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 text-center">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-white mb-1">AI</div>
                  <div className="text-sm text-slate-400">Powered</div>
                </CardContent>
              </Card>
            </MotionDiv>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-6"
            >
              <TabsList className="grid w-full grid-cols-5 bg-slate-800/50 border border-slate-700">
                <TabsTrigger
                  value="intent"
                  className="data-[state=active]:bg-blue-600"
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  AI Assistant
                </TabsTrigger>
                <TabsTrigger
                  value="browse"
                  className="data-[state=active]:bg-blue-600"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Browse Templates
                </TabsTrigger>
                <TabsTrigger
                  value="builder"
                  className="data-[state=active]:bg-blue-600"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Workflow Builder
                </TabsTrigger>
                <TabsTrigger
                  value="profiles"
                  className="data-[state=active]:bg-blue-600"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Project Profiles
                </TabsTrigger>
                <TabsTrigger
                  value="success"
                  className="data-[state=active]:bg-blue-600"
                  disabled={!generatedServerData}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Generated Server
                </TabsTrigger>
              </TabsList>

              {/* AI Assistant Tab - Intent Capture */}
              <TabsContent value="intent" className="space-y-6">
                <Card className="bg-slate-800/30 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center">
                      <Wand2 className="w-5 h-5 mr-2 text-blue-400" />
                      Describe Your Workflow
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      Tell us what you want to automate, and we&apos;ll
                      recommend the best servers and generate a custom workflow
                      for you.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <IntentCapture
                      onAnalyze={handleAnalyzeIntent}
                      isAnalyzing={isAnalyzingIntent}
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Workflow Builder Tab - Analysis Results */}
              <TabsContent value="workflow-builder" className="space-y-6">
                {workflowIntent &&
                  workflowRecommendations.length > 0 &&
                  generatedWorkflow && (
                    <WorkflowAnalysisResults
                      intent={workflowIntent}
                      recommendations={workflowRecommendations}
                      workflow={generatedWorkflow}
                      validation={{
                        isValid: true,
                        errors: [],
                        warnings: [],
                      }}
                      onGenerate={handleGenerateWorkflow}
                      onEdit={() => setActiveTab("intent")}
                      onUpdateRecommendations={(updatedRecs) =>
                        setWorkflowRecommendations(updatedRecs)
                      }
                      availableServers={servers}
                      isGenerating={isGeneratingServer}
                    />
                  )}
              </TabsContent>

              {/* Generated Server Tab - Success Screen */}
              <TabsContent value="success" className="space-y-6">
                {generatedServerData && (
                  <WorkflowGenerationSuccess
                    serverId={
                      generatedServerData.id || generatedServerData._id || ""
                    }
                    serverName={
                      generatedServerData.name || "Custom Workflow Server"
                    }
                    downloadUrl={`/api/custom-servers/${
                      generatedServerData.id || generatedServerData._id
                    }/download`}
                    mcpConfig={generatedServerData.mcpConfig || {}}
                    metadata={{
                      totalTools: generatedServerData.metadata?.totalTools || 0,
                      totalServers:
                        generatedServerData.metadata?.totalServers || 0,
                      complexity:
                        generatedServerData.metadata?.complexity || "medium",
                      estimatedTime:
                        generatedServerData.metadata?.estimatedTime ||
                        "5 minutes",
                    }}
                    onDownload={handleDownloadServer}
                    onCreateAnother={handleResetWorkflow}
                  />
                )}
              </TabsContent>

              {/* Browse Templates Tab */}
              <TabsContent value="browse" className="space-y-6">
                {/* Search and Filters */}
                <Card className="bg-slate-800/30 border-slate-700">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white">
                        Discover Workflow Templates
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        {session && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => {
                              setEditingTemplate(null);
                              setShowTemplateFormModal(true);
                            }}
                            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white"
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            Create Template
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            ui.setViewMode(
                              ui.uiState.viewMode === "grid" ? "list" : "grid"
                            )
                          }
                          className="text-slate-300 border-slate-600"
                          title={
                            ui.uiState.viewMode === "grid"
                              ? "Switch to list view"
                              : "Switch to grid view"
                          }
                        >
                          {ui.uiState.viewMode === "grid" ? (
                            <List className="w-4 h-4" />
                          ) : (
                            <Grid3X3 className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowFilterPanel(true)}
                          className="text-slate-300 border-slate-600"
                        >
                          <Filter className="w-4 h-4 mr-2" />
                          Filters
                          {ui.uiState.filters.categories.length +
                            ui.uiState.filters.complexity.length >
                            0 && (
                            <Badge className="ml-2 bg-blue-500 text-white">
                              {ui.uiState.filters.categories.length +
                                ui.uiState.filters.complexity.length}
                            </Badge>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex space-x-4">
                      <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <Input
                          placeholder="Search templates, categories, or use cases..."
                          value={ui.uiState.searchQuery}
                          onChange={(e) => ui.setSearchQuery(e.target.value)}
                          className="pl-10 bg-slate-700/50 border-slate-600 text-slate-200"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* All Templates */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">
                      {ui.uiState.searchQuery
                        ? "Search Results"
                        : "All Templates"}
                    </h3>
                    <Badge variant="outline" className="text-slate-400">
                      {filteredTemplates.length} templates
                    </Badge>
                  </div>

                  {templates.isLoading ? (
                    <div
                      className={
                        ui.uiState.viewMode === "grid"
                          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                          : "flex flex-col gap-4"
                      }
                    >
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Card
                          key={i}
                          className="bg-slate-800/50 border-slate-700 animate-pulse"
                        >
                          <CardContent className="p-6">
                            <div className="h-32 bg-slate-700 rounded"></div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : filteredTemplates.length > 0 ? (
                    <div
                      className={
                        ui.uiState.viewMode === "grid"
                          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                          : "flex flex-col gap-4"
                      }
                    >
                      {filteredTemplates.map((template, index) => (
                        <WorkflowTemplateCard
                          key={template.id}
                          template={template}
                          index={index}
                          onSelect={handleTemplateSelect}
                          onPreview={handleTemplatePreview}
                          onFavorite={handleFavoriteToggle}
                          isFavorited={favoriteTemplates.has(template.id)}
                          session={session}
                          onEdit={handleEditTemplate}
                          onDelete={handleDeleteTemplate}
                        />
                      ))}
                    </div>
                  ) : (
                    <Card className="bg-slate-800/30 border-slate-700">
                      <CardContent className="py-12 text-center">
                        <Search className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-300 mb-2">
                          No templates found
                        </h3>
                        <p className="text-slate-500">
                          Try adjusting your search or filter criteria
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Workflow Builder Tab */}
              <TabsContent value="builder" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Server Selection */}
                  <div className="space-y-6">
                    <ServerSelection
                      servers={servers}
                      selectedServers={ui.uiState.selectedServers}
                      onServerAdd={handleServerAdd}
                      onServerRemove={handleServerRemove}
                      onToolsUpdate={handleToolsUpdate}
                      compatibilityInfo={
                        compatibility.analysis
                          ? {
                              score: compatibility.analysis.compatibility.score,
                              issues:
                                compatibility.analysis.compatibility.issues,
                            }
                          : undefined
                      }
                    />
                  </div>

                  {/* Workflow Preview */}
                  <div className="space-y-6">
                    <WorkflowPreview
                      template={selectedTemplate || undefined}
                      customServers={
                        !selectedTemplate
                          ? ui.uiState.selectedServers
                          : undefined
                      }
                      analysisResults={
                        compatibility.analysis
                          ? {
                              score: compatibility.analysis.compatibility.score,
                              issues:
                                compatibility.analysis.compatibility.issues,
                              recommendations:
                                compatibility.analysis.compatibility
                                  .recommendations,
                            }
                          : undefined
                      }
                      onApply={handleGenerateFromBuilder}
                    />

                    {/* Action Buttons */}
                    {ui.uiState.selectedServers.length > 0 && (
                      <Card className="bg-slate-800/30 border-slate-700">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-center">
                            <div className="text-sm text-slate-400">
                              {ui.uiState.selectedServers.length} servers
                              selected •{" "}
                              {ui.uiState.selectedServers.reduce(
                                (sum, s) => sum + s.selectedTools.length,
                                0
                              )}{" "}
                              tools configured
                            </div>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                onClick={handleSaveProfile}
                                disabled={profiles.isLoading}
                                className="text-slate-300 border-slate-600 hover:bg-slate-700"
                              >
                                <Save className="w-4 h-4 mr-2" />
                                Save Profile
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Project Profiles Tab */}
              <TabsContent value="profiles" className="space-y-6">
                <Card className="bg-slate-800/30 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">
                      Project Profiles
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {profiles.profiles.length === 0 ? (
                      <div className="text-center py-12">
                        <Users className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-300 mb-2">
                          No profiles yet
                        </h3>
                        <p className="text-slate-500 mb-4">
                          Create your first project profile in the Workflow
                          Builder
                        </p>
                        <Button
                          onClick={() => setActiveTab("builder")}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white"
                        >
                          <Zap className="w-4 h-4 mr-2" />
                          Start Building
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {profiles.profiles.map((profile) => {
                          const totalTools = profile.servers.reduce(
                            (sum, server) =>
                              sum + (server.selectedTools?.length || 0),
                            0
                          );
                          const formattedDate = new Date(
                            profile.updatedAt
                          ).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          });

                          return (
                            <Card
                              key={profile.id}
                              className="bg-slate-700/50 border-slate-600 hover:border-slate-500 transition-all"
                            >
                              <CardHeader className="pb-3">
                                <div className="flex items-start justify-between">
                                  <CardTitle className="text-white text-lg">
                                    {profile.name}
                                  </CardTitle>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      if (
                                        confirm(
                                          `Are you sure you want to delete "${profile.name}"?`
                                        )
                                      ) {
                                        try {
                                          await profiles.deleteProfile(
                                            profile.id
                                          );
                                        } catch {
                                          alert("Failed to delete profile");
                                        }
                                      }
                                    }}
                                    className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 h-8 w-8 p-0"
                                  >
                                    🗑️
                                  </Button>
                                </div>
                              </CardHeader>
                              <CardContent className="space-y-4">
                                <p className="text-slate-300 text-sm line-clamp-2">
                                  {profile.description}
                                </p>

                                <div className="grid grid-cols-2 gap-2">
                                  <div className="bg-slate-800/50 rounded-lg p-2">
                                    <div className="text-xs text-slate-400">
                                      Servers
                                    </div>
                                    <div className="text-lg font-semibold text-blue-400">
                                      {profile.servers.length}
                                    </div>
                                  </div>
                                  <div className="bg-slate-800/50 rounded-lg p-2">
                                    <div className="text-xs text-slate-400">
                                      Tools
                                    </div>
                                    <div className="text-lg font-semibold text-purple-400">
                                      {totalTools}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-slate-600">
                                  <div className="flex items-center gap-2">
                                    <Badge
                                      variant="secondary"
                                      className={`text-xs ${
                                        profile.environment === "production"
                                          ? "bg-green-500/20 text-green-300"
                                          : profile.environment === "staging"
                                          ? "bg-yellow-500/20 text-yellow-300"
                                          : "bg-blue-500/20 text-blue-300"
                                      }`}
                                    >
                                      {profile.environment}
                                    </Badge>
                                    <span className="text-xs text-slate-500">
                                      {formattedDate}
                                    </span>
                                  </div>
                                  <Button
                                    size="sm"
                                    onClick={() =>
                                      handleLoadProfile(profile.id)
                                    }
                                    className="bg-blue-600 hover:bg-blue-500 text-white"
                                  >
                                    Load
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Template Preview Modal */}
            <AnimatePresence>
              {showPreview && selectedTemplate && (
                <MotionDiv
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                  onClick={() => setShowPreview(false)}
                >
                  <MotionDiv
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-slate-800 rounded-xl border border-slate-700 max-w-4xl max-h-[90vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="p-6">
                      <WorkflowPreview
                        template={selectedTemplate}
                        onApply={() => {
                          handleTemplateSelect(selectedTemplate);
                          setShowPreview(false);
                        }}
                      />
                    </div>
                  </MotionDiv>
                </MotionDiv>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>

      <Footer />

      {/* Save Profile Dialog */}
      <SaveProfileDialog
        open={showSaveProfileDialog}
        onOpenChange={setShowSaveProfileDialog}
        onSave={handleSaveProfileConfirm}
        selectedServers={ui.uiState.selectedServers}
        existingProfiles={profiles.profiles}
        isSaving={isSavingProfile}
      />

      {/* Save Server Config Dialog */}
      <SaveServerConfigDialog
        open={showServerConfigDialog}
        onOpenChange={setShowServerConfigDialog}
        onSave={handleGenerateServerConfirm}
        serverCount={ui.uiState.selectedServers.length}
        toolCount={ui.uiState.selectedServers.reduce(
          (sum, s) => sum + s.selectedTools.length,
          0
        )}
        existingServers={existingServers}
        isSaving={isGeneratingServer}
        suggestedName={`Custom MCP Server`}
      />

      {/* Workflow Server Config Dialog (for AI Assistant) */}
      <SaveServerConfigDialog
        open={showWorkflowServerConfigDialog}
        onOpenChange={setShowWorkflowServerConfigDialog}
        onSave={handleGenerateWorkflowConfirm}
        serverCount={workflowRecommendations.length}
        toolCount={workflowRecommendations.reduce(
          (sum, rec) => sum + rec.tools.length,
          0
        )}
        existingServers={existingServers}
        isSaving={isGeneratingServer}
        suggestedName={
          generatedWorkflow?.name || "AI Generated Workflow Server"
        }
      />

      {/* Server Configuration Check Modal */}
      <ServerConfigurationModal
        open={showServerConfigModal}
        onOpenChange={setShowServerConfigModal}
        serverStatuses={serverConfigStatuses}
        onRecheck={handleRecheckConfiguration}
        onProceed={handleConfigurationComplete}
        configLoaded={mcpConfigLoaded}
        onUploadConfig={handleMCPConfigUpload}
      />

      {/* Template Form Modal */}
      <TemplateFormModal
        isOpen={showTemplateFormModal}
        onClose={() => {
          setShowTemplateFormModal(false);
          setEditingTemplate(null);
        }}
        onSuccess={() => {
          templates.fetchTemplates();
        }}
        template={editingTemplate}
      />

      {/* Filter Panel */}
      <FilterPanel
        isOpen={showFilterPanel}
        onClose={() => setShowFilterPanel(false)}
        categories={categories}
        selectedCategories={ui.uiState.filters.categories}
        selectedComplexities={ui.uiState.filters.complexity}
        onCategoryToggle={handleCategoryToggle}
        onComplexityToggle={handleComplexityToggle}
        onClearFilters={handleClearFilters}
      />
    </div>
  );
}
