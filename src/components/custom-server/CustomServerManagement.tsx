"use client";

import { useState, useEffect, useCallback } from "react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Download,
  Trash2,
  Copy,
  Check,
  Server,
  Eye,
  Settings,
  Layers,
  Zap,
  Edit,
  History as HistoryIcon,
  Terminal,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EditCustomServerModal } from "./EditCustomServerModal";
import { ChangeHistoryModal } from "./ChangeHistoryModal";
import { CLIInstructions } from "./CLIInstructions";

interface SelectedServer {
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
}

interface CustomServer {
  _id?: string;
  id: string;
  name: string;
  description: string;
  category: string | null;
  icon: string | null;
  color: string | null;
  selectedServers: SelectedServer[];
  deploymentConfig: {
    type: "local" | "remote";
    port: number;
    bridgePort: number;
    healthEndpoint: string;
    toolsEndpoint: string;
  };
  status: string;
  deploymentStatus?: string;
  createdAt: string;
  updatedAt?: string;
  serverUrl: string;
  healthEndpoint: string;
  toolsEndpoint: string;
  mcpConfig: Record<string, unknown>;
  serverCode?: string;
  packageJson?: string;
  version?: string;
  changeHistory?: Array<{
    version: string;
    modifiedBy: string;
    modifiedByEmail: string;
    modifiedAt: Date;
    changes: string;
    changeDetails?: {
      nameChanged?: boolean;
      descriptionChanged?: boolean;
      toolsAdded?: string[];
      toolsRemoved?: string[];
      serversAdded?: string[];
      serversRemoved?: string[];
      configChanged?: boolean;
    };
  }>;
}

export function CustomServerManagement() {
  const { currentWorkspace } = useWorkspaceContext();
  const [servers, setServers] = useState<CustomServer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedConfig, setCopiedConfig] = useState<string | null>(null);
  const [selectedServer, setSelectedServer] = useState<CustomServer | null>(
    null
  );
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [serverToEdit, setServerToEdit] = useState<CustomServer | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [serverForHistory, setServerForHistory] = useState<CustomServer | null>(
    null
  );

  const fetchCustomServers = useCallback(async () => {
    try {
      setLoading(true);
      const url = currentWorkspace
        ? `/api/custom-servers?workspaceId=${currentWorkspace.id}`
        : "/api/custom-servers";
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch servers");

      const data = await response.json();
      console.log("CustomServerManagement - API response:", data); // Debug log
      setServers(data.data || data.servers || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [currentWorkspace]);

  useEffect(() => {
    fetchCustomServers();
  }, [fetchCustomServers]);

  const handleDelete = async (serverId: string) => {
    if (!confirm("Are you sure you want to delete this custom server?")) return;

    try {
      const response = await fetch(`/api/custom-servers/${serverId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete server");

      setServers(servers.filter((s) => s.id !== serverId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete server");
    }
  };

  const handleDownload = (serverId: string) => {
    window.open(`/api/custom-servers/${serverId}/download`, "_blank");
  };

  const copyMcpConfig = async (server: CustomServer) => {
    const configText = JSON.stringify(server.mcpConfig, null, 2);
    await navigator.clipboard.writeText(configText);
    setCopiedConfig(server.id);
    setTimeout(() => setCopiedConfig(null), 2000);
  };

  const openServerDetails = (server: CustomServer) => {
    console.log("Opening server details for:", server.name);
    console.log("Server mcpConfig:", server.mcpConfig);
    console.log("mcpConfig type:", typeof server.mcpConfig);
    console.log("mcpConfig keys:", server.mcpConfig ? Object.keys(server.mcpConfig) : "null");
    setSelectedServer(server);
    setShowDetailsModal(true);
  };

  const handleEdit = (server: CustomServer) => {
    setServerToEdit(server);
    setShowEditModal(true);
  };

  const handleEditSave = () => {
    // Refresh the server list after edit
    fetchCustomServers();
  };

  const handleViewHistory = (server: CustomServer) => {
    setServerForHistory(server);
    setShowHistoryModal(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-500 bg-red-500/10">
        <AlertDescription className="text-red-400">
          Error loading custom servers: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (servers.length === 0) {
    return (
      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="p-12 text-center">
          <Server className="w-16 h-16 text-slate-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            No Custom Servers
          </h3>
          <p className="text-slate-400 mb-6">
            You haven&apos;t created any custom servers yet. Use the Server
            Builder to create your first custom MCP server.
          </p>
          <Button onClick={() => (window.location.href = "/custom-server")}>
            Create Custom Server
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Information Alert */}
      <Alert className="border-blue-500 bg-blue-500/10">
        <Server className="h-4 w-4" />
        <AlertDescription className="text-blue-300">
          <strong>How Custom Servers Work:</strong> Servers created here are
          configuration packages, not live deployments. Download the ZIP file,
          extract it, run{" "}
          <code className="bg-slate-700 px-1 rounded">
            npm install && npm start
          </code>{" "}
          to deploy locally. The MCP config can then be used in your MCP client.
          Alternatively, use the CLI (
          <code className="bg-slate-700 px-1 rounded">fmcp</code>) for version
          control, pull/push workflows, and automated deployments.
        </AlertDescription>
      </Alert>

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Your Custom Servers</h2>
        <Button onClick={fetchCustomServers} variant="outline" size="sm">
          Refresh
        </Button>
      </div>

      {/* Modern Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {servers.map((server) => {
          const totalTools = server.selectedServers.reduce(
            (total, s) => total + s.tools.length,
            0
          );

          return (
            <TooltipProvider key={server.id}>
              <Card className="group relative bg-gradient-to-br from-slate-900/90 to-slate-800/90 border border-slate-700/50 hover:border-slate-600/80 transition-all duration-300 overflow-hidden backdrop-blur-sm hover:shadow-lg hover:shadow-blue-500/10">
                {/* Gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-cyan-500/0 group-hover:from-blue-500/5 group-hover:to-cyan-500/5 transition-all duration-300 pointer-events-none" />

                {/* Floating action buttons on bottom left border */}
                <div className="absolute bottom-0 left-0 right-0 flex gap-1 px-3 py-2 border-t border-slate-700/0 group-hover:border-slate-700/80 bg-slate-900/0 group-hover:bg-slate-900/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDownload(server.id)}
                        className="h-7 w-7 hover:bg-blue-600/90 hover:text-white transition-all"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="bg-slate-900 border-slate-600 text-white"
                    >
                      <p className="text-xs font-medium">Download</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => copyMcpConfig(server)}
                        className="h-7 w-7 hover:bg-purple-600/90 hover:text-white transition-all"
                      >
                        {copiedConfig === server.id ? (
                          <Check className="h-3.5 w-3.5 text-green-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="bg-slate-900 border-slate-600 text-white"
                    >
                      <p className="text-xs font-medium">
                        {copiedConfig === server.id ? "Copied!" : "Copy Config"}
                      </p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleEdit(server)}
                        className="h-7 w-7 hover:bg-cyan-600/90 hover:text-white transition-all"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="bg-slate-900 border-slate-600 text-white"
                    >
                      <p className="text-xs font-medium">Edit Server</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => openServerDetails(server)}
                        className="h-7 w-7 hover:bg-green-600/90 hover:text-white transition-all"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="bg-slate-900 border-slate-600 text-white"
                    >
                      <p className="text-xs font-medium">View Details</p>
                    </TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(server.id)}
                        className="h-7 w-7 hover:bg-red-600/90 hover:text-white transition-all"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="bg-slate-900 border-slate-600 text-white"
                    >
                      <p className="text-xs font-medium">Delete Server</p>
                    </TooltipContent>
                  </Tooltip>
                </div>

                <CardContent className="p-4 relative">
                  {/* Header with icon and title */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all duration-300 text-lg">
                        {server.icon || "🔧"}
                      </div>
                      <div className="absolute inset-0 rounded-xl bg-blue-500/20 group-hover:animate-ping" />
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5">
                      <h3 className="font-semibold text-white text-sm line-clamp-1 group-hover:text-blue-300 transition-colors">
                        {server.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge
                          variant="secondary"
                          className="text-[10px] bg-slate-700/50 text-slate-300 border-0 px-1.5 py-0"
                        >
                          {server.category || "Custom"}
                        </Badge>
                        <div className="flex items-center gap-1 text-[10px] text-slate-500">
                          <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                          Local
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-slate-400 text-xs mb-3 line-clamp-2 leading-relaxed">
                    {server.description}
                  </p>

                  {/* Compact stats with icons */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <div className="w-6 h-6 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                        <Layers className="h-3 w-3 text-blue-400" />
                      </div>
                      <span className="font-semibold text-white text-sm">
                        {server.selectedServers.length}
                      </span>
                      <span className="text-[10px]">Servers</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <div className="w-6 h-6 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                        <Zap className="h-3 w-3 text-cyan-400" />
                      </div>
                      <span className="font-semibold text-white text-sm">
                        {totalTools}
                      </span>
                      <span className="text-[10px]">Tools</span>
                    </div>
                  </div>

                  {/* Footer with date and status */}
                  <div className="flex items-center justify-between pt-2.5 mb-2 border-t border-slate-700/50">
                    <div className="text-[10px] text-slate-500">
                      {new Date(server.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                      Local
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TooltipProvider>
          );
        })}
      </div>

      {/* Server Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                {selectedServer?.name} - Server Details
              </DialogTitle>
              {selectedServer && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleViewHistory(selectedServer)}
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  <HistoryIcon className="w-4 h-4 mr-2" />
                  View History
                </Button>
              )}
            </div>
          </DialogHeader>

          {selectedServer && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="servers">Source Servers</TabsTrigger>
                <TabsTrigger value="tools">Tools</TabsTrigger>
                <TabsTrigger value="config">MCP Config</TabsTrigger>
                <TabsTrigger value="cli">
                  <Terminal className="w-4 h-4 mr-1" />
                  CLI Access
                </TabsTrigger>
              </TabsList>

              <div className="mt-4 max-h-[60vh] overflow-y-auto">
                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-white">
                        Server Information
                      </h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Name:</span>
                          <span className="text-white">
                            {selectedServer.name}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Category:</span>
                          <span className="text-white">
                            {selectedServer.category}
                          </span>
                        </div>
                        {/* Port information hidden - remote server feature not released */}
                        {/* <div className="flex justify-between">
                          <span className="text-slate-400">Port:</span>
                          <span className="text-white">
                            {selectedServer.deploymentConfig.port}
                          </span>
                        </div> */}
                        <div className="flex justify-between">
                          <span className="text-slate-400">Type:</span>
                          <span className="text-white">
                            {selectedServer.deploymentConfig.type}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Status:</span>
                          <Badge
                            variant={
                              selectedServer.deploymentStatus === "running"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {selectedServer.deploymentStatus === "running"
                              ? "🟢 Running"
                              : "📦 Ready"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-semibold text-white">Statistics</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-slate-700/30 p-3 rounded text-center">
                          <div className="text-lg font-bold text-blue-400">
                            {selectedServer.selectedServers.length}
                          </div>
                          <div className="text-xs text-slate-400">
                            Source Servers
                          </div>
                        </div>
                        <div className="bg-slate-700/30 p-3 rounded text-center">
                          <div className="text-lg font-bold text-purple-400">
                            {selectedServer.selectedServers.reduce(
                              (total, s) => total + s.tools.length,
                              0
                            )}
                          </div>
                          <div className="text-xs text-slate-400">
                            Total Tools
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white mb-2">
                      Description
                    </h4>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {selectedServer.description}
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="servers" className="space-y-4">
                  <h4 className="font-semibold text-white">
                    Source Servers ({selectedServer.selectedServers.length})
                  </h4>
                  <div className="space-y-3">
                    {selectedServer.selectedServers.map((sourceServer, idx) => (
                      <div key={idx} className="bg-slate-700/20 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-white">
                            {sourceServer.serverName}
                          </h5>
                          <Badge variant="outline">
                            {sourceServer.tools.length} tools
                          </Badge>
                        </div>
                        <div className="text-xs text-slate-400 space-y-1">
                          <div>
                            Type: {sourceServer.isLocal ? "Local" : "Remote"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="tools" className="space-y-4">
                  <h4 className="font-semibold text-white">Available Tools</h4>
                  <div className="space-y-4">
                    {selectedServer.selectedServers.map(
                      (sourceServer, serverIdx) => (
                        <div key={serverIdx} className="space-y-2">
                          <h5 className="font-medium text-blue-400 flex items-center gap-2">
                            <Layers className="w-4 h-4" />
                            {sourceServer.serverName} (
                            {sourceServer.tools.length} tools)
                          </h5>
                          <div className="grid gap-2">
                            {sourceServer.tools.map((tool, toolIdx) => (
                              <div
                                key={toolIdx}
                                className="bg-slate-700/20 p-3 rounded"
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <Zap className="w-3 h-3 text-yellow-400" />
                                  <span className="font-medium text-white text-sm">
                                    {tool.name}
                                  </span>
                                </div>
                                <p className="text-slate-300 text-xs">
                                  {tool.description}
                                </p>
                                {tool.parameters &&
                                  tool.parameters.length > 0 && (
                                    <div className="mt-2">
                                      <div className="text-xs text-slate-400 mb-1">
                                        Parameters:
                                      </div>
                                      <div className="flex flex-wrap gap-1">
                                        {tool.parameters.map(
                                          (param, paramIdx) => (
                                            <Badge
                                              key={paramIdx}
                                              variant="outline"
                                              className="text-xs"
                                            >
                                              {param}
                                            </Badge>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="config" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-white">
                      MCP Configuration
                    </h4>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyMcpConfig(selectedServer)}
                      disabled={!selectedServer.mcpConfig || Object.keys(selectedServer.mcpConfig).length === 0}
                    >
                      {copiedConfig === selectedServer.id ? (
                        <>
                          <Check className="w-4 h-4 mr-2" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 mr-2" />
                          Copy Config
                        </>
                      )}
                    </Button>
                  </div>
                  {selectedServer.mcpConfig && Object.keys(selectedServer.mcpConfig).length > 0 ? (
                    <>
                      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <Settings className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                          <div className="text-sm text-blue-200">
                            <p className="font-medium mb-2">How to use this configuration:</p>
                            <ol className="list-decimal list-inside space-y-1.5 text-xs text-blue-300/90">
                              <li>Copy the configuration below using the &quot;Copy Config&quot; button</li>
                              <li>Open your MCP client&apos;s config file:
                                <ul className="list-disc list-inside ml-4 mt-1 space-y-0.5 text-blue-300/80">
                                  <li>Claude Desktop: <code className="bg-blue-950/50 px-1 rounded">~/Library/Application Support/Claude/claude_desktop_config.json</code></li>
                                  <li>VS Code Copilot: <code className="bg-blue-950/50 px-1 rounded">~/Library/Application Support/Code/User/globalStorage/github.copilot-chat/mcp.json</code></li>
                                </ul>
                              </li>
                              <li>Add the configuration to the <code className="bg-blue-950/50 px-1 rounded">mcpServers</code> section</li>
                              <li>Download the server files and run <code className="bg-blue-950/50 px-1 rounded">npm install</code></li>
                              <li>Update the <code className="bg-blue-950/50 px-1 rounded">args</code> path to point to your downloaded <code className="bg-blue-950/50 px-1 rounded">server.js</code> file</li>
                              <li>Restart your MCP client to load the new server</li>
                            </ol>
                          </div>
                        </div>
                      </div>
                      <div className="bg-slate-900 rounded-lg p-4 border border-slate-700">
                        <pre className="text-sm text-slate-300 whitespace-pre-wrap overflow-x-auto font-mono">
                          {JSON.stringify(selectedServer.mcpConfig, null, 2)}
                        </pre>
                      </div>
                    </>
                  ) : (
                    <div className="bg-slate-800/50 rounded-lg p-8 text-center border border-slate-700">
                      <Settings className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                      <p className="text-slate-400 mb-2">No MCP Configuration Available</p>
                      <p className="text-slate-500 text-sm">
                        This server may have been created before MCP config generation was added. 
                        Download the server package to get the configuration files.
                      </p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="cli" className="space-y-4">
                  <CLIInstructions
                    serverId={selectedServer.id}
                    serverName={selectedServer.name}
                    version={selectedServer.version}
                    mode="compact"
                  />
                </TabsContent>
              </div>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Server Modal */}
      {serverToEdit && (
        <EditCustomServerModal
          open={showEditModal}
          onOpenChange={setShowEditModal}
          server={serverToEdit}
          onSave={handleEditSave}
        />
      )}

      {/* Change History Modal */}
      {serverForHistory && (
        <ChangeHistoryModal
          open={showHistoryModal}
          onOpenChange={setShowHistoryModal}
          serverName={serverForHistory.name}
          currentVersion={serverForHistory.version || "1.0.0"}
          changeHistory={serverForHistory.changeHistory}
          serverId={serverForHistory.id}
          onRollbackSuccess={fetchCustomServers}
        />
      )}
    </div>
  );
}
