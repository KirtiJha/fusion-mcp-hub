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
  ExternalLink,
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
          Alternatively, use the CLI (<code className="bg-slate-700 px-1 rounded">fmcp</code>) 
          for version control, pull/push workflows, and automated deployments.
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
            <Card
              key={server.id}
              className="bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-all duration-300 group overflow-hidden"
            >
              <CardContent className="p-0">
                {/* Header with Gradient */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center text-lg">
                      {server.icon || "🔧"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate">
                        {server.name}
                      </h3>
                      <p className="text-white/80 text-xs truncate">
                        {server.category}
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="text-xs px-2 py-1 bg-green-500/20 text-green-300 border-green-400/50"
                    >
                      📦
                    </Badge>
                  </div>
                </div>

                <div className="p-4 space-y-4">
                  {/* Description */}
                  <p className="text-slate-300 text-xs leading-relaxed line-clamp-2">
                    {server.description}
                  </p>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 gap-2 p-3 bg-slate-700/20 rounded-lg">
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-400">
                        {server.selectedServers.length}
                      </div>
                      <div className="text-xs text-slate-400">Servers</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-purple-400">
                        {totalTools}
                      </div>
                      <div className="text-xs text-slate-400">Tools</div>
                    </div>
                  </div>

                  {/* Source Servers Preview */}
                  {/* <div className="space-y-2">
                    <div className="text-xs text-slate-400">Combines:</div>
                    <div className="flex flex-wrap gap-1">
                      {server.selectedServers
                        .slice(0, 2)
                        .map((sourceServer, idx) => (
                          <Badge
                            key={idx}
                            variant="outline"
                            className="text-xs px-2 py-1 border-slate-600 text-slate-300"
                          >
                            {sourceServer.serverName}
                          </Badge>
                        ))}
                      {server.selectedServers.length > 2 && (
                        <Badge
                          variant="outline"
                          className="text-xs px-2 py-1 border-slate-600 text-slate-400"
                        >
                          +{server.selectedServers.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </div> */}

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    {/* Primary Actions */}
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleDownload(server.id)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Download className="w-3 h-3 mr-2" />
                        Download
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openServerDetails(server)}
                      >
                        <Eye className="w-3 h-3 mr-2" />
                        Details
                      </Button>
                    </div>

                    {/* Secondary Actions - Copy Config and Edit */}
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyMcpConfig(server)}
                        className="text-xs"
                      >
                        {copiedConfig === server.id ? (
                          <>
                            <Check className="w-3 h-3 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 mr-2" />
                            Config
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(server)}
                        className="text-xs border-blue-500/50 text-blue-400 hover:bg-blue-500/10"
                      >
                        <Edit className="w-3 h-3 mr-2" />
                        Edit
                      </Button>
                    </div>

                    {/* Management Actions */}
                    <div className="grid grid-cols-2 gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.open(server.serverUrl, "_blank")}
                        className="text-xs"
                      >
                        <ExternalLink className="w-3 h-3 mr-1" />
                        Open
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(server.id)}
                        className="text-xs"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex justify-between items-center pt-2 border-t border-slate-700 text-xs text-slate-500">
                    <span>
                      {new Date(server.createdAt).toLocaleDateString()}
                    </span>
                    <span className="capitalize">
                      {server.deploymentConfig.type}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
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
                  <div className="bg-slate-900 rounded-lg p-4">
                    <pre className="text-sm text-slate-300 whitespace-pre-wrap overflow-x-auto">
                      {JSON.stringify(selectedServer.mcpConfig, null, 2)}
                    </pre>
                  </div>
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
