"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Save,
  X,
  Server,
  Settings,
  Layers,
  AlertCircle,
  Loader2,
  Zap,
  History,
  Plus,
  Search,
  CheckCircle,
  Download,
  Upload,
  FileJson,
  ClipboardPaste,
} from "lucide-react";
import { useServers } from "@/hooks/useServers";
import type { MCPServer } from "@/types/community";

interface SelectedTool {
  name: string;
  description: string;
  parameters?: string[];
  example?: string;
  serverId?: string;
  serverName?: string;
}

interface SelectedServer {
  serverId: string;
  serverName: string;
  tools: SelectedTool[];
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
  version?: string;
  changeHistory?: Array<{
    version: string;
    modifiedBy: string;
    modifiedByEmail: string;
    modifiedAt: Date;
    changes: string;
  }>;
}

interface EditCustomServerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  server: CustomServer;
  onSave: () => void;
}

const CATEGORIES = [
  "Integration",
  "Database",
  "Cloud",
  "Development",
  "Analytics",
  "Communication",
  "Custom",
];

const EMOJI_ICONS = [
  "🚀",
  "⚡",
  "🔥",
  "💎",
  "🌟",
  "🎯",
  "📊",
  "🔧",
  "🛠️",
  "💻",
  "🌐",
  "📡",
  "🎨",
  "🔒",
  "⚙️",
];

export function EditCustomServerModal({
  open,
  onOpenChange,
  server,
  onSave,
}: EditCustomServerModalProps) {
  const [name, setName] = useState(server.name);
  const [description, setDescription] = useState(server.description);
  const [category, setCategory] = useState(server.category || "Custom");
  const [icon, setIcon] = useState(server.icon || "🚀");
  const [selectedServers, setSelectedServers] = useState<SelectedServer[]>(
    server.selectedServers
  );
  const [deploymentType, setDeploymentType] = useState<"local" | "remote">(
    server.deploymentConfig.type
  );
  const [port, setPort] = useState(server.deploymentConfig.port.toString());
  const [bridgePort, setBridgePort] = useState(
    server.deploymentConfig.bridgePort.toString()
  );
  const [changeDescription, setChangeDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("basic");
  const [showAddServerDialog, setShowAddServerDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedServerForToolSelection, setSelectedServerForToolSelection] =
    useState<MCPServer | null>(null);
  const [selectedToolsForNewServer, setSelectedToolsForNewServer] = useState<
    Set<string>
  >(new Set());
  const [saveResult, setSaveResult] = useState<{
    success: boolean;
    downloadUrl?: string;
    version?: string;
    changes?: string;
  } | null>(null);
  const [needsMCPValidation, setNeedsMCPValidation] = useState(false);
  const [originalServerIds, setOriginalServerIds] = useState<string[]>([]);
  const [showMCPValidationStep, setShowMCPValidationStep] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [mcpConfigContent, setMcpConfigContent] = useState("");
  const [mcpValidationErrors, setMcpValidationErrors] = useState<string[]>([]);
  const [showNameChangeConfirmation, setShowNameChangeConfirmation] =
    useState(false);
  const [mcpConfigLoaded, setMcpConfigLoaded] = useState(false);
  const [pastedJson, setPastedJson] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingPaste, setIsProcessingPaste] = useState(false);
  const [pendingSaveData, setPendingSaveData] = useState<{
    name: string;
    description: string;
    category: string | null;
    icon: string | null;
    selectedServers: SelectedServer[];
    deploymentConfig: {
      type: "local" | "remote";
      port: number;
      bridgePort: number;
      healthEndpoint: string;
      toolsEndpoint: string;
    };
    changeDescription?: string;
  } | null>(null);
  const [showRemoveServerConfirmation, setShowRemoveServerConfirmation] =
    useState(false);
  const [serverToRemove, setServerToRemove] = useState<number | null>(null);

  // Load available servers
  const { servers: availableServers, isLoading: serversLoading } = useServers();

  // Reset form when server changes
  useEffect(() => {
    if (open) {
      setName(server.name);
      setDescription(server.description);
      setCategory(server.category || "Custom");
      setIcon(server.icon || "🚀");
      setSelectedServers(server.selectedServers);
      setDeploymentType(server.deploymentConfig.type);
      setPort(server.deploymentConfig.port.toString());
      setBridgePort(server.deploymentConfig.bridgePort.toString());
      setChangeDescription("");
      setError(null);
      setActiveTab("basic");
      setSaveResult(null);
      setNeedsMCPValidation(false);

      // Track original server IDs
      setOriginalServerIds(server.selectedServers.map((s) => s.serverId));
    }
  }, [open, server]);

  const handleSave = async () => {
    // Validation
    if (!name.trim()) {
      setError("Server name is required");
      return;
    }

    if (!description.trim()) {
      setError("Server description is required");
      return;
    }

    if (selectedServers.length === 0) {
      setError("At least one server must be selected");
      return;
    }

    const portNum = parseInt(port);
    const bridgePortNum = parseInt(bridgePort);

    if (isNaN(portNum) || portNum < 1000 || portNum > 65535) {
      setError("Port must be a number between 1000 and 65535");
      return;
    }

    if (isNaN(bridgePortNum) || bridgePortNum < 1000 || bridgePortNum > 65535) {
      setError("Bridge port must be a number between 1000 and 65535");
      return;
    }

    // Check if name changed (creates new server)
    const nameChanged = name !== server.name;

    // Check if new servers have been added
    const currentServerIds = selectedServers.map((s) => s.serverId);
    const newServersAdded = currentServerIds.some(
      (id) => !originalServerIds.includes(id)
    );

    const updateData = {
      name,
      description,
      category,
      icon,
      selectedServers,
      deploymentConfig: {
        type: deploymentType,
        port: portNum,
        bridgePort: bridgePortNum,
        healthEndpoint: `/health`,
        toolsEndpoint: `/tools`,
      },
      changeDescription: changeDescription || undefined,
    };

    // PRIORITY 1: If new servers added, show MCP validation first
    if (newServersAdded) {
      setPendingSaveData(updateData);
      setShowMCPValidationStep(true);
      setNeedsMCPValidation(true);
      return;
    }

    // PRIORITY 2: If name changed (and no new servers), show confirmation
    if (nameChanged) {
      setPendingSaveData(updateData);
      setShowNameChangeConfirmation(true);
      return;
    }

    // Otherwise, proceed with save
    await performSave(updateData);
  };

  const performSave = async (updateData: {
    name: string;
    description: string;
    category: string | null;
    icon: string | null;
    selectedServers: SelectedServer[];
    deploymentConfig: {
      type: "local" | "remote";
      port: number;
      bridgePort: number;
      healthEndpoint: string;
      toolsEndpoint: string;
    };
    changeDescription?: string;
  }) => {
    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/custom-servers/${server.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update server");
      }

      // Store result for success display
      setSaveResult({
        success: true,
        downloadUrl: result.data.downloadUrl,
        version: result.version,
        changes: result.changes,
      });

      // Switch to success tab
      setActiveTab("success");

      // Trigger parent refresh
      onSave();

      // Close modal after 2 seconds
      setTimeout(() => {
        onOpenChange(false);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update server");
    } finally {
      setIsSaving(false);
      setPendingSaveData(null);
      setShowNameChangeConfirmation(false);
      setShowMCPValidationStep(false);
    }
  };

  const toggleTool = (serverIndex: number, toolName: string) => {
    const updatedServers = [...selectedServers];
    const serverTools = updatedServers[serverIndex].tools;
    const toolIndex = serverTools.findIndex((t) => t.name === toolName);

    if (toolIndex === -1) {
      // Tool not selected, this shouldn't happen in edit mode
      return;
    }

    // Remove tool
    serverTools.splice(toolIndex, 1);

    // If no tools left, remove the server
    if (serverTools.length === 0) {
      updatedServers.splice(serverIndex, 1);
    }

    setSelectedServers(updatedServers);
  };

  const handleAddServer = (serverData: MCPServer) => {
    // Check if server is already added
    const isAlreadyAdded = selectedServers.some(
      (s) => s.serverId === serverData.id
    );

    if (isAlreadyAdded) {
      setError("This server has already been added");
      return;
    }

    // Open tool selection dialog
    setSelectedServerForToolSelection(serverData);
    // Select all tools by default
    setSelectedToolsForNewServer(new Set(serverData.tools.map((t) => t.name)));
  };

  const handleConfirmAddServer = () => {
    if (!selectedServerForToolSelection) return;

    const serverData = selectedServerForToolSelection;
    const selectedToolNames = selectedToolsForNewServer;

    // Add server with only selected tools
    const newServer: SelectedServer = {
      serverId: serverData.id,
      serverName: serverData.name,
      endpoint: serverData.defaultEndpoint || "",
      isLocal: serverData.hostingType !== "remote",
      tools: serverData.tools
        .filter((tool) => selectedToolNames.has(tool.name))
        .map((tool) => ({
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters,
          example: tool.example,
          serverId: serverData.id,
          serverName: serverData.name,
        })),
    };

    if (newServer.tools.length === 0) {
      setError("Please select at least one tool");
      return;
    }

    setSelectedServers([...selectedServers, newServer]);
    setSelectedServerForToolSelection(null);
    setSelectedToolsForNewServer(new Set());
    setShowAddServerDialog(false);
    setSearchQuery("");
  };

  const toggleToolSelection = (toolName: string) => {
    const newSet = new Set(selectedToolsForNewServer);
    if (newSet.has(toolName)) {
      newSet.delete(toolName);
    } else {
      newSet.add(toolName);
    }
    setSelectedToolsForNewServer(newSet);
  };

  const removeServer = (serverIndex: number) => {
    setServerToRemove(serverIndex);
    setShowRemoveServerConfirmation(true);
  };

  const confirmRemoveServer = () => {
    if (serverToRemove !== null) {
      const updatedServers = [...selectedServers];
      updatedServers.splice(serverToRemove, 1);
      setSelectedServers(updatedServers);
      setServerToRemove(null);
    }
    setShowRemoveServerConfirmation(false);
  };

  // MCP Configuration handlers
  const handleMCPConfigUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        processMCPConfig(content);
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/json") {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        processMCPConfig(content);
      };
      reader.readAsText(file);
    }
  };

  const handlePasteJson = () => {
    setIsProcessingPaste(true);
    try {
      processMCPConfig(pastedJson);
    } finally {
      setIsProcessingPaste(false);
    }
  };

  const processMCPConfig = (content: string) => {
    try {
      const parsed = JSON.parse(content);
      setMcpConfigContent(content);

      // Validate that all new servers are configured
      const errors: string[] = [];
      const newServerIds = selectedServers
        .filter((s) => !originalServerIds.includes(s.serverId))
        .map((s) => s.serverId);

      newServerIds.forEach((serverId) => {
        if (!parsed.mcpServers || !parsed.mcpServers[serverId]) {
          errors.push(`Server "${serverId}" is not configured in mcp.json`);
        }
      });

      setMcpValidationErrors(errors);
      setMcpConfigLoaded(true);
    } catch {
      setMcpValidationErrors([
        "Invalid JSON format. Please check your mcp.json file.",
      ]);
      setMcpConfigLoaded(false);
    }
  };

  const totalTools = selectedServers.reduce(
    (sum, server) => sum + server.tools.length,
    0
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-slate-800 border-slate-700 text-white overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-2">
            <Server className="w-6 h-6 text-blue-400" />
            Edit Custom Server
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Modify your custom MCP server configuration. Version:{" "}
            {server.version || "1.0.0"}
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex-1 overflow-hidden flex flex-col"
        >
          <TabsList
            className={`grid w-full ${
              saveResult ? "grid-cols-4" : "grid-cols-3"
            } bg-slate-700/50`}
          >
            <TabsTrigger
              value="basic"
              className="data-[state=active]:bg-slate-600"
              disabled={!!saveResult}
            >
              <Server className="w-4 h-4 mr-2" />
              Basic Info
            </TabsTrigger>
            <TabsTrigger
              value="servers"
              className="data-[state=active]:bg-slate-600"
              disabled={!!saveResult}
            >
              <Layers className="w-4 h-4 mr-2" />
              Servers & Tools
            </TabsTrigger>
            <TabsTrigger
              value="config"
              className="data-[state=active]:bg-slate-600"
              disabled={!!saveResult}
            >
              <Settings className="w-4 h-4 mr-2" />
              Configuration
            </TabsTrigger>
            {saveResult && (
              <TabsTrigger
                value="success"
                className="data-[state=active]:bg-green-600"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Success!
              </TabsTrigger>
            )}
          </TabsList>

          <div className="flex-1 overflow-y-auto py-4 px-1">
            {/* Basic Info Tab */}
            <TabsContent value="basic" className="space-y-4 mt-0">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Server Name *</Label>
                <Input
                  id="edit-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Custom Server"
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">Description *</Label>
                <Textarea
                  id="edit-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this server does..."
                  rows={3}
                  className="bg-slate-700 border-slate-600 text-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-category">Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      {CATEGORIES.map((cat) => (
                        <SelectItem
                          key={cat}
                          value={cat}
                          className="text-white"
                        >
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Icon</Label>
                  <div className="grid grid-cols-8 gap-2">
                    {EMOJI_ICONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setIcon(emoji)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center text-2xl transition-all ${
                          icon === emoji
                            ? "bg-blue-500 ring-2 ring-blue-400"
                            : "bg-slate-700 hover:bg-slate-600"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-change-desc">
                  Change Description (Optional)
                </Label>
                <Textarea
                  id="edit-change-desc"
                  value={changeDescription}
                  onChange={(e) => setChangeDescription(e.target.value)}
                  placeholder="Describe what changes you made..."
                  rows={2}
                  className="bg-slate-700 border-slate-600 text-white resize-none"
                />
                <p className="text-xs text-slate-400">
                  This will be recorded in the version history
                </p>
              </div>

              {/* Version History Preview */}
              {server.changeHistory && server.changeHistory.length > 0 && (
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <History className="w-4 h-4" />
                    Recent Changes
                  </Label>
                  <div className="bg-slate-700/50 rounded-lg p-3 space-y-2 max-h-40 overflow-y-auto">
                    {server.changeHistory
                      .slice(-3)
                      .reverse()
                      .map((entry, idx) => (
                        <div
                          key={idx}
                          className="text-xs bg-slate-800/50 rounded p-2"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="outline" className="text-xs">
                              v{entry.version}
                            </Badge>
                            <span className="text-slate-400">
                              {new Date(entry.modifiedAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-slate-300">{entry.changes}</p>
                          <p className="text-slate-500 mt-1">
                            by {entry.modifiedByEmail}
                          </p>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Servers & Tools Tab */}
            <TabsContent value="servers" className="space-y-4 mt-0">
              <div className="bg-slate-700/30 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-white">
                      Selected Servers & Tools
                    </h4>
                    <p className="text-sm text-slate-400">
                      Manage tools from your source servers
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-400">
                        {selectedServers.length}
                      </div>
                      <div className="text-xs text-slate-400">Servers</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-400">
                        {totalTools}
                      </div>
                      <div className="text-xs text-slate-400">Tools</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Add Server Section */}
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-blue-300 flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      Add More Servers
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Browse available MCP servers and add tools to your custom
                      server
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAddServerDialog(!showAddServerDialog)}
                    className="text-blue-300 hover:bg-blue-500/20"
                  >
                    {showAddServerDialog ? (
                      <X className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                {showAddServerDialog && (
                  <div className="space-y-3 mt-4">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search servers..."
                        className="pl-10 bg-slate-700 border-slate-600 text-white"
                      />
                    </div>

                    {/* Available Servers List */}
                    {serversLoading ? (
                      <div className="text-center py-4">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-400" />
                        <p className="text-sm text-slate-400 mt-2">
                          Loading servers...
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {availableServers
                          .filter((s) => {
                            // Filter out already selected servers
                            const isSelected = selectedServers.some(
                              (sel) => sel.serverId === s.id
                            );
                            // Apply search filter
                            const matchesSearch =
                              searchQuery === "" ||
                              s.name
                                .toLowerCase()
                                .includes(searchQuery.toLowerCase()) ||
                              s.description
                                .toLowerCase()
                                .includes(searchQuery.toLowerCase());
                            return !isSelected && matchesSearch;
                          })
                          .map((availableServer) => (
                            <div
                              key={availableServer.id}
                              className="bg-slate-700/50 rounded-lg p-3 hover:bg-slate-700/70 transition-colors"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h5 className="font-medium text-white text-sm">
                                    {availableServer.name}
                                  </h5>
                                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                                    {availableServer.description}
                                  </p>
                                  <div className="flex items-center gap-2 mt-2">
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {availableServer.tools.length} tools
                                    </Badge>
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {availableServer.category}
                                    </Badge>
                                  </div>
                                </div>
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    handleAddServer(availableServer)
                                  }
                                  className="ml-2 bg-blue-600 hover:bg-blue-700"
                                >
                                  <Plus className="w-4 h-4 mr-1" />
                                  Add
                                </Button>
                              </div>
                            </div>
                          ))}

                        {availableServers.filter((s) => {
                          const isSelected = selectedServers.some(
                            (sel) => sel.serverId === s.id
                          );
                          const matchesSearch =
                            searchQuery === "" ||
                            s.name
                              .toLowerCase()
                              .includes(searchQuery.toLowerCase()) ||
                            s.description
                              .toLowerCase()
                              .includes(searchQuery.toLowerCase());
                          return !isSelected && matchesSearch;
                        }).length === 0 && (
                          <div className="text-center py-8">
                            <Server className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                            <p className="text-sm text-slate-400">
                              {searchQuery
                                ? "No servers match your search"
                                : "All available servers have been added"}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Selected Servers List */}
              <div className="space-y-4">
                {selectedServers.map((selectedServer, serverIdx) => (
                  <div
                    key={serverIdx}
                    className="bg-slate-700/20 rounded-lg p-4 border border-slate-600"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h5 className="font-medium text-blue-400 flex items-center gap-2">
                          <Layers className="w-4 h-4" />
                          {selectedServer.serverName}
                        </h5>
                        <Badge variant="outline">
                          {selectedServer.tools.length} tools
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeServer(serverIdx)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        title="Remove entire server"
                      >
                        <X className="w-4 h-4 mr-1" />
                        Remove Server
                      </Button>
                    </div>

                    <div className="grid gap-2 max-h-60 overflow-y-auto">
                      {selectedServer.tools.map((tool, toolIdx) => (
                        <div
                          key={toolIdx}
                          className="bg-slate-800/50 rounded p-3 flex items-start justify-between hover:bg-slate-800/70 transition-colors"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Zap className="w-3 h-3 text-yellow-400" />
                              <span className="font-medium text-white text-sm">
                                {tool.name}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-2">
                              {tool.description}
                            </p>
                            {tool.parameters && tool.parameters.length > 0 && (
                              <div className="flex gap-1 mt-2 flex-wrap">
                                {tool.parameters
                                  .slice(0, 3)
                                  .map((param, idx) => (
                                    <Badge
                                      key={idx}
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {param}
                                    </Badge>
                                  ))}
                                {tool.parameters.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{tool.parameters.length - 3}
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleTool(serverIdx, tool.name)}
                            className="ml-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {selectedServers.length === 0 && (
                  <Alert className="bg-yellow-500/10 border-yellow-500/50">
                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                    <AlertDescription className="text-yellow-200">
                      No servers selected. You must have at least one server
                      with tools.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </TabsContent>

            {/* Configuration Tab */}
            <TabsContent value="config" className="space-y-4 mt-0">
              <div className="space-y-2">
                <Label>Deployment Type</Label>
                <Select
                  value={deploymentType}
                  onValueChange={(value: "local" | "remote") =>
                    setDeploymentType(value)
                  }
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600">
                    <SelectItem value="local" className="text-white">
                      Local Deployment
                    </SelectItem>
                    <SelectItem value="remote" className="text-white">
                      Remote Deployment
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-port">Server Port *</Label>
                  <Input
                    id="edit-port"
                    type="number"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    placeholder="3000"
                    min="1000"
                    max="65535"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                  <p className="text-xs text-slate-400">
                    Port for the MCP server (1000-65535)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-bridge-port">Bridge Port *</Label>
                  <Input
                    id="edit-bridge-port"
                    type="number"
                    value={bridgePort}
                    onChange={(e) => setBridgePort(e.target.value)}
                    placeholder="3001"
                    min="1000"
                    max="65535"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                  <p className="text-xs text-slate-400">
                    Port for the HTTP bridge (1000-65535)
                  </p>
                </div>
              </div>

              <div className="bg-slate-700/30 rounded-lg p-4">
                <h4 className="font-medium text-white mb-2">Endpoints</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Health Check:</span>
                    <code className="text-blue-400">/health</code>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tools Endpoint:</span>
                    <code className="text-blue-400">/tools</code>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Server URL:</span>
                    <code className="text-blue-400">
                      http://localhost:{port}
                    </code>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Success Tab */}
            {saveResult && (
              <TabsContent value="success" className="space-y-6 mt-0">
                <div className="text-center space-y-4">
                  <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-green-400" />
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Server Updated Successfully!
                    </h3>
                    <p className="text-slate-400">
                      Version {saveResult.version} has been generated and is
                      ready to download
                    </p>
                  </div>
                </div>

                {/* Changes Summary */}
                {saveResult.changes && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                    <h4 className="font-medium text-blue-300 mb-2 flex items-center gap-2">
                      <History className="w-4 h-4" />
                      Changes in this update
                    </h4>
                    <p className="text-sm text-slate-300">
                      {saveResult.changes}
                    </p>
                  </div>
                )}

                {/* MCP Config Warning - show if new servers were added */}
                {needsMCPValidation && (
                  <Alert className="bg-orange-500/10 border-orange-500/50">
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                    <AlertDescription className="text-orange-200">
                      <strong>Important:</strong> You&apos;ve added new backend
                      servers to this custom server. Make sure these servers are
                      properly configured in your{" "}
                      <code className="bg-slate-600 px-1 rounded">
                        mcp.json
                      </code>{" "}
                      file:
                      <ul className="mt-2 ml-4 list-disc space-y-1">
                        {selectedServers
                          .filter(
                            (s) => !originalServerIds.includes(s.serverId)
                          )
                          .map((s, idx) => (
                            <li key={idx} className="text-sm">
                              <strong>{s.serverName}</strong> ({s.serverId})
                            </li>
                          ))}
                      </ul>
                      <p className="mt-2 text-sm">
                        Without proper configuration, the custom server
                        won&apos;t be able to connect to these backend servers.
                      </p>
                    </AlertDescription>
                  </Alert>
                )}

                {/* Download Section */}
                <div className="bg-slate-700/30 rounded-lg p-6 space-y-4">
                  <div className="text-center">
                    <h4 className="font-medium text-white mb-2">
                      Download Updated Server
                    </h4>
                    <p className="text-sm text-slate-400 mb-4">
                      Your server package has been regenerated with the latest
                      configuration. Download and extract it to use the updated
                      version.
                    </p>

                    <Button
                      onClick={() => {
                        window.open(saveResult.downloadUrl, "_blank");
                      }}
                      className="bg-green-600 hover:bg-green-700 text-white"
                      size="lg"
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Download Server Package v{saveResult.version}
                    </Button>
                  </div>
                </div>

                {/* Next Steps */}
                <div className="bg-slate-700/20 rounded-lg p-4 border border-slate-600">
                  <h4 className="font-medium text-white mb-3">Next Steps:</h4>
                  <ol className="space-y-2 text-sm text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="text-blue-400 font-bold">1.</span>
                      <span>
                        Download the server package using the button above
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-400 font-bold">2.</span>
                      <span>Extract the ZIP file to your desired location</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-400 font-bold">3.</span>
                      <span>
                        Run{" "}
                        <code className="bg-slate-600 px-1 rounded">
                          npm install
                        </code>{" "}
                        to install dependencies
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-400 font-bold">4.</span>
                      <span>
                        Update your{" "}
                        <code className="bg-slate-600 px-1 rounded">
                          mcp.json
                        </code>{" "}
                        with the new configuration
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-blue-400 font-bold">5.</span>
                      <span>
                        Start the server with{" "}
                        <code className="bg-slate-600 px-1 rounded">
                          npm start
                        </code>
                      </span>
                    </li>
                  </ol>
                </div>

                {/* Close Button */}
                <div className="flex justify-center pt-4">
                  <Button
                    onClick={() => {
                      onOpenChange(false);
                      setSaveResult(null);
                    }}
                    variant="outline"
                    className="border-slate-600 text-slate-300 hover:bg-slate-700"
                  >
                    Close
                  </Button>
                </div>
              </TabsContent>
            )}
          </div>
        </Tabs>

        {error && (
          <Alert className="bg-red-500/10 border-red-500/50 mt-4">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-200">
              {error}
            </AlertDescription>
          </Alert>
        )}

        <DialogFooter className="gap-2">
          {!saveResult && (
            <>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving & Generating...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save & Regenerate
                  </>
                )}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>

      {/* Tool Selection Dialog */}
      {selectedServerForToolSelection && (
        <Dialog
          open={!!selectedServerForToolSelection}
          onOpenChange={() => setSelectedServerForToolSelection(null)}
        >
          <DialogContent className="max-w-2xl max-h-[80vh] bg-slate-800 border-slate-700 text-white overflow-hidden flex flex-col">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" />
                Select Tools from {selectedServerForToolSelection.name}
              </DialogTitle>
              <DialogDescription className="text-slate-400">
                Choose which tools to add to your custom server
              </DialogDescription>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto space-y-2 pr-2">
              <div className="sticky top-0 bg-slate-800 pb-3 mb-2 border-b border-slate-700 z-10">
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setSelectedToolsForNewServer(
                          new Set(
                            selectedServerForToolSelection.tools.map(
                              (t) => t.name
                            )
                          )
                        )
                      }
                      className="text-xs"
                    >
                      Select All
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedToolsForNewServer(new Set())}
                      className="text-xs"
                    >
                      Deselect All
                    </Button>
                  </div>
                  <Badge variant="outline" className="text-blue-400">
                    {selectedToolsForNewServer.size} /{" "}
                    {selectedServerForToolSelection.tools.length} selected
                  </Badge>
                </div>
              </div>

              {selectedServerForToolSelection.tools.map((tool, idx) => (
                <div
                  key={idx}
                  onClick={() => toggleToolSelection(tool.name)}
                  className={`
                    bg-slate-700/30 rounded-lg p-4 border cursor-pointer transition-all
                    ${
                      selectedToolsForNewServer.has(tool.name)
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-slate-600 hover:border-slate-500"
                    }
                  `}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`
                      w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 flex-shrink-0
                      ${
                        selectedToolsForNewServer.has(tool.name)
                          ? "border-blue-500 bg-blue-500"
                          : "border-slate-500"
                      }
                    `}
                    >
                      {selectedToolsForNewServer.has(tool.name) && (
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Zap className="w-3 h-3 text-yellow-400" />
                        <span className="font-medium text-white">
                          {tool.name}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 line-clamp-2">
                        {tool.description}
                      </p>
                      {tool.parameters && tool.parameters.length > 0 && (
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {tool.parameters
                            .slice(0, 4)
                            .map((param, paramIdx) => (
                              <Badge
                                key={paramIdx}
                                variant="outline"
                                className="text-xs"
                              >
                                {param}
                              </Badge>
                            ))}
                          {tool.parameters.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{tool.parameters.length - 4}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <DialogFooter className="gap-2 mt-4 pt-4 border-t border-slate-700">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedServerForToolSelection(null);
                  setSelectedToolsForNewServer(new Set());
                }}
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmAddServer}
                disabled={selectedToolsForNewServer.size === 0}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add {selectedToolsForNewServer.size} Tool
                {selectedToolsForNewServer.size !== 1 ? "s" : ""}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Name Change Confirmation Dialog */}
      <Dialog
        open={showNameChangeConfirmation}
        onOpenChange={setShowNameChangeConfirmation}
      >
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              Create New Server?
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Changing the server name will create a new server instead of
              updating the existing one.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="bg-slate-800/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Original Name:</span>
                <span className="text-white font-medium">{server.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">New Name:</span>
                <span className="text-white font-medium">{name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Original Version:</span>
                <span className="text-white font-medium">
                  {server.version || "1.0.0"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">New Version:</span>
                <span className="text-blue-400 font-medium">
                  1.0.0 (new server)
                </span>
              </div>
            </div>

            <Alert className="bg-blue-500/10 border-blue-500/50">
              <AlertCircle className="h-4 w-4 text-blue-500" />
              <AlertDescription className="text-blue-200 text-sm">
                This creates a fork of your server. The original server &quot;
                {server.name}&quot; will remain unchanged.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowNameChangeConfirmation(false);
                setPendingSaveData(null);
              }}
              className="border-slate-600 text-slate-300"
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (pendingSaveData) {
                  // MCP validation already done if needed, proceed with save
                  await performSave(pendingSaveData);
                }
              }}
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create New Server"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Server Confirmation Dialog */}
      <Dialog
        open={showRemoveServerConfirmation}
        onOpenChange={setShowRemoveServerConfirmation}
      >
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Remove Server?
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Are you sure you want to remove this server and all its tools from
              your custom server?
            </DialogDescription>
          </DialogHeader>

          {serverToRemove !== null && selectedServers[serverToRemove] && (
            <div className="bg-slate-800/50 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-blue-400" />
                <span className="text-white font-medium">
                  {selectedServers[serverToRemove].serverName}
                </span>
              </div>
              <div className="text-sm text-slate-400">
                This will remove {selectedServers[serverToRemove].tools.length}{" "}
                tool
                {selectedServers[serverToRemove].tools.length !== 1
                  ? "s"
                  : ""}{" "}
                from your custom server.
              </div>
            </div>
          )}

          <Alert className="bg-red-500/10 border-red-500/50">
            <AlertCircle className="h-4 w-4 text-red-500" />
            <AlertDescription className="text-red-200 text-sm">
              This action cannot be undone. You&apos;ll need to add the server
              again if you change your mind.
            </AlertDescription>
          </Alert>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowRemoveServerConfirmation(false);
                setServerToRemove(null);
              }}
              className="border-slate-600 text-slate-300"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmRemoveServer}
              className="bg-red-600 hover:bg-red-700"
            >
              <X className="w-4 h-4 mr-2" />
              Remove Server
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MCP Validation Dialog */}
      <Dialog
        open={showMCPValidationStep}
        onOpenChange={setShowMCPValidationStep}
      >
        <DialogContent className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-500" />
              MCP Configuration Required
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              You&apos;ve added new backend servers. These must be configured in
              your mcp.json file.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {/* List of new servers */}
            <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4">
              <h4 className="font-medium text-orange-300 mb-2">
                New Servers Added (
                {
                  selectedServers.filter(
                    (s) => !originalServerIds.includes(s.serverId)
                  ).length
                }
                )
              </h4>
              <ul className="space-y-2">
                {selectedServers
                  .filter((s) => !originalServerIds.includes(s.serverId))
                  .map((s, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <Server className="w-4 h-4 text-orange-400" />
                      <span className="text-white font-medium">
                        {s.serverName}
                      </span>
                      <span className="text-slate-400">({s.serverId})</span>
                      <Badge variant="outline" className="text-xs">
                        {s.tools.length} tool{s.tools.length !== 1 ? "s" : ""}
                      </Badge>
                    </li>
                  ))}
              </ul>
            </div>

            {/* Upload Interface - Same as Create Flow */}
            {!mcpConfigLoaded ? (
              <div className="space-y-4">
                <div className="text-center space-y-2">
                  <AlertCircle className="w-12 h-12 text-blue-400 mx-auto" />
                  <h3 className="text-lg font-semibold text-white">
                    Upload your mcp.json configuration
                  </h3>
                  <p className="text-sm text-slate-400">
                    Upload your mcp.json to validate which source servers are
                    configured
                  </p>
                </div>

                <Tabs defaultValue="upload" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 bg-slate-800">
                    <TabsTrigger
                      value="upload"
                      className="data-[state=active]:bg-blue-600"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload File
                    </TabsTrigger>
                    <TabsTrigger
                      value="drag"
                      className="data-[state=active]:bg-blue-600"
                    >
                      <FileJson className="w-4 h-4 mr-2" />
                      Drag & Drop
                    </TabsTrigger>
                    <TabsTrigger
                      value="paste"
                      className="data-[state=active]:bg-blue-600"
                    >
                      <ClipboardPaste className="w-4 h-4 mr-2" />
                      Paste JSON
                    </TabsTrigger>
                  </TabsList>

                  {/* Upload File Tab */}
                  <TabsContent value="upload" className="space-y-4 mt-4">
                    <p className="text-sm text-slate-400 text-center">
                      Click the button below to select your mcp.json file
                    </p>
                    <p className="text-xs text-slate-500 text-center">
                      Location: ~/Library/Application Support/Code/User/mcp.json
                      (macOS)
                    </p>
                    <div className="flex justify-center">
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          accept=".json"
                          className="hidden"
                          onChange={handleMCPConfigUpload}
                        />
                        <Button
                          type="button"
                          className="bg-blue-600 hover:bg-blue-500"
                          asChild
                        >
                          <span>
                            <Upload className="w-4 h-4 mr-2" />
                            Select mcp.json File
                          </span>
                        </Button>
                      </label>
                    </div>
                  </TabsContent>

                  {/* Drag & Drop Tab */}
                  <TabsContent value="drag" className="space-y-4 mt-4">
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`
                        border-2 border-dashed rounded-lg p-12 text-center transition-colors
                        ${
                          isDragging
                            ? "border-blue-400 bg-blue-500/20"
                            : "border-slate-600 hover:border-slate-500"
                        }
                      `}
                    >
                      <FileJson
                        className={`w-16 h-16 mx-auto mb-4 ${
                          isDragging ? "text-blue-400" : "text-slate-400"
                        }`}
                      />
                      <p className="text-lg font-medium text-white mb-2">
                        {isDragging
                          ? "Drop your file here"
                          : "Drag and drop your mcp.json file"}
                      </p>
                      <p className="text-sm text-slate-400">
                        Drop your mcp.json file anywhere in this area
                      </p>
                    </div>
                  </TabsContent>

                  {/* Paste JSON Tab */}
                  <TabsContent value="paste" className="space-y-4 mt-4">
                    <p className="text-sm text-slate-400 text-center">
                      Paste the contents of your mcp.json file below
                    </p>
                    <Textarea
                      value={pastedJson}
                      onChange={(e) => setPastedJson(e.target.value)}
                      placeholder='{"mcpServers": {"example-server": {"command": "node", "args": ["server.js"]}}}'
                      className="min-h-[200px] font-mono text-sm bg-slate-900 border-slate-700"
                    />
                    <div className="flex justify-center">
                      <Button
                        type="button"
                        onClick={handlePasteJson}
                        disabled={!pastedJson.trim() || isProcessingPaste}
                        className="bg-blue-600 hover:bg-blue-500"
                      >
                        <ClipboardPaste className="w-4 h-4 mr-2" />
                        {isProcessingPaste
                          ? "Processing..."
                          : "Load Configuration"}
                      </Button>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            ) : (
              /* Show validation results */
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">
                    mcp.json loaded successfully
                  </span>
                </div>

                {mcpValidationErrors.length > 0 ? (
                  <Alert className="bg-red-500/10 border-red-500/50">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <AlertDescription className="text-red-200">
                      <p className="font-medium mb-2">
                        Configuration Issues Found:
                      </p>
                      <ul className="list-disc ml-4 space-y-1">
                        {mcpValidationErrors.map((error, idx) => (
                          <li key={idx} className="text-sm">
                            {error}
                          </li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Alert className="bg-green-500/10 border-green-500/50">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <AlertDescription className="text-green-200">
                      ✓ All new servers are properly configured in your
                      mcp.json!
                    </AlertDescription>
                  </Alert>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setMcpConfigLoaded(false);
                    setMcpConfigContent("");
                    setPastedJson("");
                  }}
                  className="w-full border-blue-500 text-blue-300"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Re-upload mcp.json
                </Button>
              </div>
            )}

            <Alert className="bg-blue-500/10 border-blue-500/50">
              <AlertCircle className="h-4 w-4 text-blue-500" />
              <AlertDescription className="text-blue-200 text-sm">
                <strong>Note:</strong> Without proper MCP configuration, your
                custom server won&apos;t be able to connect to these backend
                servers. You can skip this step and configure it later, but the
                server may not work until properly configured.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter className="gap-2 pt-4 border-t border-slate-700">
            <Button
              variant="outline"
              onClick={() => {
                setShowMCPValidationStep(false);
                setPendingSaveData(null);
                setMcpConfigContent("");
                setMcpValidationErrors([]);
              }}
              className="border-slate-600 text-slate-300"
            >
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                // Skip validation and check if name confirmation needed
                if (pendingSaveData) {
                  const nameChanged = pendingSaveData.name !== server.name;
                  setShowMCPValidationStep(false);

                  if (nameChanged) {
                    // Show name confirmation next
                    setShowNameChangeConfirmation(true);
                  } else {
                    // No name change, proceed with save
                    await performSave(pendingSaveData);
                  }
                }
              }}
              disabled={isSaving}
              className="border-orange-500 text-orange-300 hover:bg-orange-500/10"
            >
              Skip & Save Anyway
            </Button>
            <Button
              onClick={async () => {
                if (pendingSaveData) {
                  const nameChanged = pendingSaveData.name !== server.name;
                  setShowMCPValidationStep(false);

                  if (nameChanged) {
                    // Show name confirmation next
                    setShowNameChangeConfirmation(true);
                  } else {
                    // No name change, proceed with save
                    await performSave(pendingSaveData);
                  }
                }
              }}
              disabled={
                isSaving || !mcpConfigLoaded || mcpValidationErrors.length > 0
              }
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Validate & Save"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
