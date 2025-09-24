"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings,
  Server,
  Eye,
  Rocket,
  CheckCircle,
  Plus,
  Wrench,
} from "lucide-react";
import { CustomServerConfig, SelectedServer } from "@/types/custom-server";
import { MCPServer } from "@/data/mcpServers";
import { ServerSelectionStep } from "@/components/custom-server/ServerSelectionStep";
import { ToolSelectionStep } from "@/components/custom-server/ToolSelectionStep";
import { ConfigurationStep } from "@/components/custom-server/ConfigurationStep";
import { PreviewStep } from "@/components/custom-server/PreviewStep";
import { DeploymentStep } from "@/components/custom-server/DeploymentStep";
import { CustomServerManagement } from "@/components/custom-server/CustomServerManagement";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";
import { useServers } from "@/hooks/useServers";

const STEPS = [
  {
    id: 1,
    name: "Select Servers",
    icon: Server,
    description: "Choose source MCP servers",
  },
  {
    id: 2,
    name: "Select Tools",
    icon: Settings,
    description: "Pick specific tools to include",
  },
  {
    id: 3,
    name: "Configure",
    icon: Settings,
    description: "Set up server configuration",
  },
  {
    id: 4,
    name: "Preview",
    icon: Eye,
    description: "Review your custom server",
  },
  {
    id: 5,
    name: "Deploy",
    icon: Rocket,
    description: "Deploy your custom server",
  },
];

interface DeploymentResult {
  success: boolean;
  serverId?: string;
  serverUrl?: string;
  downloadUrl?: string;
  error?: string;
}

export default function CustomServerPageWrapper() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CustomServerPage />
    </Suspense>
  );
}

function CustomServerPage() {
  const searchParams = useSearchParams();
  const {
    servers: mongoServers,
    isLoading: serversLoading,
    error: serversError,
  } = useServers();
  const [currentStep, setCurrentStep] = useState(1);
  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "builder"
  );
  const [config, setConfig] = useState<Partial<CustomServerConfig>>({
    selectedServers: [],
    deploymentConfig: {
      type: "local",
      port: 4000,
      bridgePort: 4001,
      healthEndpoint: "/health",
      toolsEndpoint: "/tools",
    },
  });

  // Handle URL parameters
  useEffect(() => {
    const tab = searchParams.get("tab");
    const serverId = searchParams.get("serverId");

    if (tab) {
      setActiveTab(tab);
    }

    // If serverId is provided and we're on manage tab, scroll to that server
    if (serverId && tab === "manage") {
      // This will be handled by the CustomServerManagement component
      console.log("Navigating to server:", serverId);
    }
  }, [searchParams]);

  // Convert MongoDB servers to MCPServer format for compatibility
  const servers: MCPServer[] = mongoServers.map((server) => ({
    id: server.id || server._id?.toString(),
    name: server.name,
    description: server.description,
    version: server.version,
    language: server.language,
    category: server.category,
    features: server.features || [],
    tools: server.tools || [],
    setupInstructions: server.setupInstructions || [],
    useCases: server.useCases || [],
    githubUrl: server.githubUrl,
    icon: server.icon || "🔧",
    color: server.color || "from-blue-500 to-purple-600",
    defaultEndpoint: server.defaultEndpoint,
    // Add default values for fields that might not exist in MongoDB
    httpEndpoint: server.connectionModes?.http?.endpoint,
    websocketEndpoint: server.connectionModes?.websocket?.endpoint,
    supportsHttp: server.connectionModes?.http?.enabled ?? true,
    supportsWebSocket: server.connectionModes?.websocket?.enabled ?? true,
  }));

  // Show loading state while fetching servers
  if (serversLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navigation />
        <div className="pt-20 pb-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                <p className="text-gray-400">Loading servers...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if loading failed
  if (serversError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navigation />
        <div className="pt-20 pb-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center">
                <div className="text-red-500 mb-4">⚠️</div>
                <p className="text-gray-400">
                  Failed to load servers. Please try again.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleConfigUpdate = (updates: Partial<CustomServerConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  };

  const handleServerSelect = (server: MCPServer, selected: boolean) => {
    if (selected) {
      const newServer: SelectedServer = {
        serverId: server.id,
        serverName: server.name,
        tools: [],
        endpoint: server.defaultEndpoint || "",
        isLocal: server.hostingType !== "remote",
      };
      handleConfigUpdate({
        selectedServers: [...(config.selectedServers || []), newServer],
      });
    } else {
      handleConfigUpdate({
        selectedServers: config.selectedServers?.filter(
          (s) => s.serverId !== server.id
        ),
      });
    }
  };

  const handleToolSelectionChange = (servers: SelectedServer[]) => {
    handleConfigUpdate({ selectedServers: servers });
  };

  const handleStepNavigation = (step: number) => {
    setCurrentStep(step);
  };

  const handleDeploymentComplete = (result: DeploymentResult) => {
    console.log("Deployment completed:", result);
  };

  const getStepStatus = (stepId: number) => {
    if (stepId < currentStep) return "completed";
    if (stepId === currentStep) return "current";
    return "upcoming";
  };

  const canProceedToStep = (stepId: number): boolean => {
    switch (stepId) {
      case 1:
        return true;
      case 2:
        return !!(config.selectedServers && config.selectedServers.length > 0);
      case 3:
        return !!config.selectedServers?.some(
          (server) => server.tools.length > 0
        );
      case 4:
        return !!(
          config.name &&
          config.description &&
          config.deploymentConfig?.port
        );
      case 5:
        return !!(
          config.name &&
          config.description &&
          config.deploymentConfig?.port
        );
      default:
        return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <ServerSelectionStep
            servers={servers}
            selectedServers={config.selectedServers || []}
            onServerSelect={handleServerSelect}
            onNext={() => handleStepNavigation(2)}
          />
        );
      case 2:
        return (
          <ToolSelectionStep
            servers={servers}
            selectedServers={config.selectedServers || []}
            onSelectionChange={handleToolSelectionChange}
            onNext={() => handleStepNavigation(3)}
            onBack={() => handleStepNavigation(1)}
          />
        );
      case 3:
        return (
          <ConfigurationStep
            config={config}
            onConfigUpdate={handleConfigUpdate}
            onNext={() => handleStepNavigation(4)}
            onBack={() => handleStepNavigation(2)}
          />
        );
      case 4:
        return (
          <PreviewStep
            config={config as CustomServerConfig}
            servers={servers}
            onNext={() => handleStepNavigation(5)}
            onBack={() => handleStepNavigation(3)}
          />
        );
      case 5:
        return (
          <DeploymentStep
            config={config as CustomServerConfig}
            onBack={() => handleStepNavigation(4)}
            onComplete={handleDeploymentComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div>
      {/* Navigation */}
      <Navigation />

      {/* Main Content */}
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">
              Custom MCP Server Builder
            </h1>
            <p className="text-xl text-slate-300 max-w-2xl mx-auto">
              Create your own custom MCP server by selecting specific tools from
              multiple servers and deploying them as a unified solution.
            </p>
          </div>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="max-w-6xl mx-auto"
          >
            <TabsList className="grid w-full grid-cols-2 mb-8 bg-slate-800/50 border-slate-700">
              <TabsTrigger
                value="builder"
                className="flex items-center gap-2 text-slate-300 data-[state=active]:text-white"
              >
                <Plus className="h-4 w-4" />
                Build New Server
              </TabsTrigger>
              <TabsTrigger
                value="manage"
                className="flex items-center gap-2 text-slate-300 data-[state=active]:text-white"
              >
                <Wrench className="h-4 w-4" />
                Manage Servers
              </TabsTrigger>
            </TabsList>

            <TabsContent value="builder">
              {/* Progress Steps */}
              <Card className="bg-slate-800/50 border-slate-700 mb-8">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    {STEPS.map((step, index) => {
                      const status = getStepStatus(step.id);
                      const Icon = step.icon;
                      const canAccess = canProceedToStep(step.id);

                      return (
                        <div key={step.id} className="flex items-center">
                          <div
                            className={`flex flex-col items-center cursor-pointer ${
                              canAccess
                                ? "hover:opacity-80"
                                : "cursor-not-allowed opacity-50"
                            }`}
                            onClick={() =>
                              canAccess && handleStepNavigation(step.id)
                            }
                          >
                            <div
                              className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 border-2 transition-all ${
                                status === "completed"
                                  ? "bg-green-500 border-green-500 text-white"
                                  : status === "current"
                                  ? "bg-purple-500 border-purple-500 text-white"
                                  : "border-slate-500 text-slate-400"
                              }`}
                            >
                              {status === "completed" ? (
                                <CheckCircle className="w-6 h-6" />
                              ) : (
                                <Icon className="w-6 h-6" />
                              )}
                            </div>
                            <div className="text-center">
                              <p
                                className={`font-medium text-sm ${
                                  status === "current"
                                    ? "text-white"
                                    : "text-slate-400"
                                }`}
                              >
                                {step.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {step.description}
                              </p>
                            </div>
                          </div>
                          {index < STEPS.length - 1 && (
                            <Separator
                              orientation="horizontal"
                              className={`w-16 mx-4 ${
                                getStepStatus(step.id + 1) !== "upcoming"
                                  ? "bg-green-500"
                                  : "bg-slate-600"
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Step Content */}
              <div className="mb-8">{renderStepContent()}</div>

              {/* Configuration Summary (shown after step 2) */}
              {currentStep > 2 &&
                config.selectedServers &&
                config.selectedServers.length > 0 && (
                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-white text-lg">
                        Configuration Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-slate-700/30 rounded-lg">
                          <p className="text-2xl font-bold text-purple-400">
                            {config.selectedServers.length}
                          </p>
                          <p className="text-slate-400 text-sm">
                            Selected Servers
                          </p>
                        </div>
                        <div className="text-center p-4 bg-slate-700/30 rounded-lg">
                          <p className="text-2xl font-bold text-purple-400">
                            {config.selectedServers.reduce(
                              (total, server) => total + server.tools.length,
                              0
                            )}
                          </p>
                          <p className="text-slate-400 text-sm">
                            Selected Tools
                          </p>
                        </div>
                        <div className="text-center p-4 bg-slate-700/30 rounded-lg">
                          <p className="text-2xl font-bold text-purple-400">
                            {config.deploymentConfig?.type === "local"
                              ? "Local"
                              : "Remote"}
                          </p>
                          <p className="text-slate-400 text-sm">
                            Deployment Type
                          </p>
                        </div>
                      </div>
                      {config.name && (
                        <div className="mt-4 text-center">
                          <Badge variant="secondary" className="text-sm">
                            Server Name: {config.name}
                          </Badge>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
            </TabsContent>

            <TabsContent value="manage">
              <CustomServerManagement />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}
