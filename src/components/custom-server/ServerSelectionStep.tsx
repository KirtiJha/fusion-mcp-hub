"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRight,
  Search,
  Server,
  Upload,
  FileJson,
  ClipboardPaste,
  AlertCircle,
} from "lucide-react";
import { MCPServer } from "@/types/community";
import { SelectedServer } from "@/types/custom-server";
import { getTechIcon } from "@/utils/iconMapping";
import type { MCPServerDocument } from "@/types/community";
import { toast } from "sonner";
import {
  checkMCPServerConfiguration,
  saveMCPConfig,
  parseMCPJsonFile,
  type ServerConfigStatus,
} from "@/lib/mcp-client-checker";
import { ServerConfigurationModal } from "@/components/composition/ServerConfigurationModal";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ServerSelectionStepProps {
  servers: (MCPServer | MCPServerDocument)[];
  selectedServers: SelectedServer[];
  onServerSelect: (
    server: MCPServer | MCPServerDocument,
    selected: boolean
  ) => void;
  onNext: () => void;
}

export function ServerSelectionStep({
  servers,
  selectedServers,
  onServerSelect,
  onNext,
}: ServerSelectionStepProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [serverConfigStatuses, setServerConfigStatuses] = useState<
    ServerConfigStatus[]
  >([]);
  const [mcpConfigLoaded, setMcpConfigLoaded] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [showUploadSection, setShowUploadSection] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [pastedJson, setPastedJson] = useState("");
  const [isProcessingPaste, setIsProcessingPaste] = useState(false);

  const categories = Array.from(new Set(servers.map((s) => s.category)));

  const filteredServers = servers.filter((server) => {
    const matchesSearch =
      server.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      server.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "all" || server.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const isServerSelected = (serverId: string) => {
    return selectedServers.some((s) => s.serverId === serverId);
  };

  const canProceed = selectedServers.length > 0;

  // Handle MCP config file upload
  const handleMCPConfigUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsValidating(true);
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

      // Validate selected servers against mcp.json
      await validateSelectedServers();
    } catch (error) {
      console.error("Error uploading mcp.json:", error);
      toast.error("Failed to read file");
    } finally {
      setIsValidating(false);
    }

    // Reset input
    event.target.value = "";
  };

  // Validate selected servers against mcp.json
  const validateSelectedServers = async () => {
    if (selectedServers.length === 0) {
      toast.warning("Please select at least one server first");
      return;
    }

    setIsValidating(true);
    try {
      const serverConfigs = selectedServers.map((server) => ({
        id: server.serverId,
        name: server.serverName,
      }));

      const { serverStatuses, allConfigured, configLoaded } =
        await checkMCPServerConfiguration(serverConfigs);

      setServerConfigStatuses(serverStatuses);

      if (configLoaded) {
        setShowConfigModal(true);
        if (allConfigured) {
          toast.success("All selected servers are configured!");
        } else {
          toast.warning("Some servers need configuration");
        }
      } else {
        toast.error("Please upload your mcp.json file first");
      }
    } catch (error) {
      console.error("Error validating servers:", error);
      toast.error("Failed to validate server configuration");
    } finally {
      setIsValidating(false);
    }
  };

  // Handle configuration modal recheck
  const handleRecheckConfiguration = async () => {
    try {
      const serverConfigs = selectedServers.map((server) => ({
        id: server.serverId,
        name: server.serverName,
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

  // Handle proceeding after validation
  const handleProceedAfterValidation = () => {
    setShowConfigModal(false);
    onNext();
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    const jsonFile = files.find((file) => file.name.endsWith(".json"));

    if (jsonFile) {
      // Create a synthetic event to pass to handleMCPConfigUpload
      const syntheticEvent = {
        target: { files: [jsonFile] },
      } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleMCPConfigUpload(syntheticEvent);
    } else {
      toast.error("Please drop a valid JSON file");
    }
  };

  // Handle paste JSON
  const handlePasteJson = async () => {
    if (!pastedJson.trim()) {
      toast.error("Please paste JSON content");
      return;
    }

    setIsProcessingPaste(true);
    try {
      // Validate and parse JSON
      const result = parseMCPJsonFile(pastedJson);

      if (!result.success || !result.config) {
        toast.error(result.error || "Invalid JSON format");
        return;
      }

      // Save to sessionStorage
      saveMCPConfig(result.config);
      setMcpConfigLoaded(true);

      const serverCount = Object.keys(result.config.servers || {}).length;
      toast.success(
        `mcp.json loaded successfully! Found ${serverCount} servers.`
      );

      setPastedJson(""); // Clear textarea after successful upload
      setShowUploadSection(false); // Hide upload section after successful upload

      // Validate selected servers if any
      if (selectedServers.length > 0) {
        await validateSelectedServers();
      }
    } catch (error) {
      console.error("Error processing pasted JSON:", error);
      toast.error("Failed to process JSON");
    } finally {
      setIsProcessingPaste(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-white flex items-center gap-2 text-base">
            <Server className="w-4 h-4 text-purple-400" />
            Select MCP Servers
          </CardTitle>
          <p className="text-slate-400 text-sm">
            Choose the MCP servers you want to include in your custom server.
            You&apos;ll be able to select specific tools from each server in the
            next step.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
              <Input
                placeholder="Search servers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-slate-700 border-slate-600 text-white text-sm h-9"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-44 bg-slate-700 border-slate-600 text-white text-sm h-9">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-600">
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Server Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredServers.map((server) => {
              const selected = isServerSelected(server.id);
              return (
                <div
                  key={server.id}
                  className={`relative p-3 border rounded-lg cursor-pointer transition-all ${
                    selected
                      ? "bg-purple-500/10 border-purple-500/50 ring-1 ring-purple-500/20"
                      : "bg-gradient-to-br from-slate-800/40 to-slate-900/40 border-slate-600 hover:from-slate-700/60 hover:to-slate-800/60 hover:border-slate-500"
                  }`}
                  onClick={() => onServerSelect(server, !selected)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const techIcon = getTechIcon(
                          server.name,
                          server.category
                        );
                        const IconComponent = techIcon.icon;
                        return (
                          <div
                            className={`w-7 h-7 rounded-lg ${techIcon.bgColor} flex items-center justify-center`}
                          >
                            <IconComponent
                              className={`w-3.5 h-3.5 ${techIcon.color}`}
                            />
                          </div>
                        );
                      })()}
                      <Checkbox
                        checked={selected}
                        onCheckedChange={(checked: boolean) =>
                          onServerSelect(server, checked)
                        }
                        className="border-slate-500"
                      />
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-slate-600 text-slate-200 text-xs px-1.5 py-0.5"
                    >
                      {server.tools.length} tools
                    </Badge>
                  </div>

                  <h3 className="font-semibold text-white mb-1.5 text-sm">
                    {server.name}
                  </h3>
                  <p className="text-xs text-slate-400 mb-2 line-clamp-2">
                    {server.description}
                  </p>

                  <div className="flex flex-wrap gap-1 mb-2">
                    <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                      {server.category}
                    </Badge>
                    <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                      {server.language}
                    </Badge>
                  </div>

                  {/* Port information hidden - remote server feature not released */}
                  {/* <div className="text-xs text-slate-500">
                    Port: {server.defaultEndpoint?.split(":").pop() || "N/A"}
                  </div> */}
                </div>
              );
            })}
          </div>

          {filteredServers.length === 0 && (
            <div className="text-center py-8">
              <Server className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">
                No servers found matching your criteria.
              </p>
            </div>
          )}

          {/* Selection Summary */}
          {selectedServers.length > 0 && (
            <div className="bg-slate-700/30 rounded-lg p-3">
              <h4 className="font-medium text-white mb-2 text-sm">
                Selected Servers ({selectedServers.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedServers.map((server) => {
                  const serverInfo = servers.find(
                    (s) => s.id === server.serverId
                  );
                  return (
                    <Badge
                      key={server.serverId}
                      variant="secondary"
                      className="bg-purple-500/20 text-purple-200 border-purple-500/30 text-xs px-2 py-0.5"
                    >
                      {serverInfo?.icon} {server.serverName}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {/* Smart Composition - Validate Configuration */}
          {selectedServers.length > 0 && (
            <Card className="bg-blue-500/10 border-blue-500/30">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {/* Header */}
                  {(!mcpConfigLoaded || showUploadSection) && (
                    <div className="text-center space-y-2">
                      <AlertCircle className="w-10 h-10 text-blue-400 mx-auto" />
                      <h3 className="text-base font-semibold text-white">
                        {showUploadSection
                          ? "Re-upload your mcp.json configuration"
                          : "Upload your mcp.json configuration"}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Upload your mcp.json to validate which source servers
                        are configured and get setup instructions for missing
                        ones.
                      </p>
                    </div>
                  )}

                  {/* Show tabbed upload interface if config not loaded or re-uploading */}
                  {(!mcpConfigLoaded || showUploadSection) && (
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
                          Location: ~/Library/Application
                          Support/Code/User/mcp.json (macOS)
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
                          placeholder='{"servers": {"example-server": {"command": "node", "args": ["server.js"], "type": "stdio"}}}'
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
                  )}

                  {/* Show validation controls when config is loaded */}
                  {mcpConfigLoaded && !showUploadSection && (
                    <div className="flex items-start gap-3">
                      <FileJson className="w-5 h-5 text-green-400 mt-1" />
                      <div className="flex-1">
                        <h4 className="font-medium text-white mb-1">
                          Smart Composition - Configuration Loaded
                        </h4>
                        <p className="text-sm text-slate-400 mb-3">
                          Your mcp.json has been loaded. Validate your selected
                          servers to check their configuration status.
                        </p>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={validateSelectedServers}
                            disabled={isValidating}
                            className="bg-purple-600 hover:bg-purple-700 border-purple-500 text-white"
                          >
                            {isValidating
                              ? "Validating..."
                              : "Validate Servers"}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setShowUploadSection(true)}
                            className="bg-blue-600 hover:bg-blue-700 border-blue-500 text-white"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Re-upload mcp.json
                          </Button>
                        </div>
                        <p className="text-xs text-green-400 mt-2">
                          ✓ mcp.json loaded successfully
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex justify-end">
            <Button
              onClick={onNext}
              disabled={!canProceed}
              className="flex items-center gap-2 text-sm h-9"
            >
              Next: Select Tools
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Server Configuration Modal */}
      <ServerConfigurationModal
        open={showConfigModal}
        onOpenChange={setShowConfigModal}
        serverStatuses={serverConfigStatuses}
        onRecheck={handleRecheckConfiguration}
        onProceed={handleProceedAfterValidation}
        onUploadConfig={handleMCPConfigUpload}
        configLoaded={mcpConfigLoaded}
      />
    </div>
  );
}
