"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle,
  Copy,
  ExternalLink,
  RefreshCw,
  Server,
  XCircle,
  Upload,
  FileJson,
  ClipboardPaste,
} from "lucide-react";
import { toast } from "sonner";

interface ServerConfigStatus {
  serverId: string;
  serverName: string;
  isConfigured: boolean;
  isAvailable: boolean;
  configSnippet?: string;
  setupInstructions?: string;
  documentationUrl?: string;
}

interface ServerConfigurationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serverStatuses: ServerConfigStatus[];
  onRecheck: () => Promise<void>;
  onProceed: () => void;
  onUploadConfig?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  configLoaded?: boolean;
}

export function ServerConfigurationModal({
  open,
  onOpenChange,
  serverStatuses,
  onRecheck,
  onProceed,
  onUploadConfig,
  configLoaded = true,
}: ServerConfigurationModalProps) {
  const [isRechecking, setIsRechecking] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [pastedJson, setPastedJson] = useState("");
  const [isProcessingPaste, setIsProcessingPaste] = useState(false);
  const [showUploadSection, setShowUploadSection] = useState(false);

  const missingServers = serverStatuses.filter((s) => !s.isConfigured);
  const availableServers = serverStatuses.filter((s) => s.isConfigured);
  const allConfigured = missingServers.length === 0;

  const handleRecheck = async () => {
    setIsRechecking(true);
    try {
      await onRecheck();
      if (missingServers.length === 0) {
        toast.success("All servers are now configured!");
      }
    } catch (error) {
      console.error("Error rechecking servers:", error);
      toast.error("Failed to recheck server configuration");
    } finally {
      setIsRechecking(false);
    }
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

    if (jsonFile && onUploadConfig) {
      // Create a synthetic event to pass to onUploadConfig
      const syntheticEvent = {
        target: { files: [jsonFile] },
      } as unknown as React.ChangeEvent<HTMLInputElement>;
      handleUploadConfigWrapper(syntheticEvent);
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
      // Validate JSON
      JSON.parse(pastedJson); // Just validate, don't need to use the result

      // Create a File object from the pasted JSON
      const blob = new Blob([pastedJson], { type: "application/json" });
      const file = new File([blob], "mcp.json", { type: "application/json" });

      if (onUploadConfig) {
        // Create a synthetic event
        const syntheticEvent = {
          target: { files: [file] },
        } as unknown as React.ChangeEvent<HTMLInputElement>;
        onUploadConfig(syntheticEvent);
        setPastedJson(""); // Clear textarea after successful upload
        setShowUploadSection(false); // Hide upload section after successful upload
      }
    } catch {
      toast.error("Invalid JSON format. Please check your input.");
    } finally {
      setIsProcessingPaste(false);
    }
  };

  // Wrapper for upload config that also hides the upload section
  const handleUploadConfigWrapper = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (onUploadConfig) {
      onUploadConfig(event);
      setShowUploadSection(false); // Hide upload section after upload
    }
  };

  const handleCopyConfig = (config: string, serverName: string) => {
    navigator.clipboard.writeText(config);
    toast.success(`Configuration for ${serverName} copied to clipboard!`);
  };

  const handleCopyAllConfigs = () => {
    const allConfigs = missingServers
      .map((s) => s.configSnippet)
      .filter(Boolean)
      .join("\n\n");
    navigator.clipboard.writeText(allConfigs);
    toast.success("All configurations copied to clipboard!");
  };

  const handleProceed = () => {
    if (allConfigured) {
      onProceed();
      onOpenChange(false);
    } else {
      toast.warning("Please configure all required servers before proceeding");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Server className="w-5 h-5 text-blue-400" />
            MCP Server Configuration Check
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            {!configLoaded
              ? "Please upload your MCP configuration file to validate server configuration"
              : allConfigured
              ? "All required servers are configured and ready!"
              : "Some servers need to be configured in your local MCP setup"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Upload mcp.json if not loaded OR user clicked re-upload */}
          {(!configLoaded || showUploadSection) && onUploadConfig && (
            <Card className="bg-blue-500/10 border-blue-500/30">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="text-center space-y-2">
                    <AlertCircle className="w-12 h-12 text-blue-400 mx-auto" />
                    <h3 className="text-lg font-semibold text-white">
                      {showUploadSection
                        ? "Re-upload your MCP configuration"
                        : "Upload your MCP configuration"}
                    </h3>
                    <p className="text-sm text-slate-400">
                      Choose your preferred method to upload your configuration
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
                        Click the button below to select your MCP configuration file
                      </p>
                      <div className="text-xs text-slate-500 space-y-1">
                        <p className="font-semibold text-slate-400 text-center">Configuration Locations:</p>
                        <p className="text-center">• <span className="text-blue-400">Copilot:</span> ~/Library/Application Support/Code/User/mcp.json</p>
                        <p className="text-center">• <span className="text-purple-400">Claude:</span> ~/Library/Application Support/Claude/claude_desktop_config.json</p>
                        <p className="text-center">• <span className="text-green-400">Bob:</span> ~/Library/Application Support/Bob-IDE/.../mcp_settings.json</p>
                      </div>
                      <div className="flex justify-center">
                        <label className="cursor-pointer">
                          <input
                            type="file"
                            accept=".json"
                            className="hidden"
                            onChange={handleUploadConfigWrapper}
                          />
                          <Button
                            type="button"
                            className="bg-blue-600 hover:bg-blue-500"
                            asChild
                          >
                            <span>
                              <Upload className="w-4 h-4 mr-2" />
                              Select Configuration File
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
                            : "Drag and drop your MCP configuration file"}
                        </p>
                        <p className="text-sm text-slate-400">
                          Drop your configuration file anywhere in this area
                        </p>
                      </div>
                    </TabsContent>

                    {/* Paste JSON Tab */}
                    <TabsContent value="paste" className="space-y-4 mt-4">
                      <p className="text-sm text-slate-400 text-center">
                        Paste the contents of your MCP configuration file below
                      </p>
                      <Textarea
                        value={pastedJson}
                        onChange={(e) => setPastedJson(e.target.value)}
                        placeholder='{"example-server": {"command": "node", "args": ["server.js"], "type": "stdio"}}'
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
              </CardContent>
            </Card>
          )}

          {/* Summary */}
          {configLoaded && (
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-green-500/10 border-green-500/30">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-slate-300">Configured</span>
                    </div>
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                      {availableServers.length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-red-500/10 border-red-500/30">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-400" />
                      <span className="text-slate-300">Missing</span>
                    </div>
                    <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                      {missingServers.length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Configured Servers */}
          {configLoaded && availableServers.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                Configured Servers
              </h3>
              <div className="space-y-2">
                {availableServers.map((server) => (
                  <div
                    key={server.serverId}
                    className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg border border-green-500/20"
                  >
                    <span className="text-slate-300">{server.serverName}</span>
                    <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                      Ready
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Missing Servers - Configuration Required */}
          {configLoaded && missingServers.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  Servers Requiring Configuration
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyAllConfigs}
                  className="text-slate-300 border-slate-600 hover:bg-slate-700"
                >
                  <Copy className="w-3 h-3 mr-2" />
                  Copy All Configs
                </Button>
              </div>

              <Card className="bg-amber-500/10 border-amber-500/30 p-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-300 space-y-1">
                    <p className="font-medium">Configuration Required</p>
                    <p className="text-amber-400">
                      Add the following configurations to your local{" "}
                      <code className="bg-slate-900/50 px-1 py-0.5 rounded">
                        mcp.json
                      </code>{" "}
                      file. This file is typically located at:
                    </p>
                    <ul className="text-xs text-amber-400 space-y-1 ml-4 list-disc">
                      <li>
                        <strong>macOS:</strong>{" "}
                        <code className="bg-slate-900/50 px-1 py-0.5 rounded">
                          ~/Library/Application Support/Code/User/mcp.json
                        </code>
                      </li>
                      <li>
                        <strong>Windows:</strong>{" "}
                        <code className="bg-slate-900/50 px-1 py-0.5 rounded">
                          %APPDATA%\Code\User\mcp.json
                        </code>
                      </li>
                      <li>
                        <strong>Linux:</strong>{" "}
                        <code className="bg-slate-900/50 px-1 py-0.5 rounded">
                          ~/.config/Code/User/mcp.json
                        </code>
                      </li>
                    </ul>
                  </div>
                </div>
              </Card>

              <div className="space-y-4">
                {missingServers.map((server) => (
                  <Card
                    key={server.serverId}
                    className="bg-slate-700/30 border-slate-600"
                  >
                    <CardContent className="pt-6 space-y-3">
                      {/* Server Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-600 flex items-center justify-center">
                            <Server className="w-5 h-5 text-slate-300" />
                          </div>
                          <div>
                            <h4 className="font-medium text-white">
                              {server.serverName}
                            </h4>
                            <p className="text-xs text-slate-400">
                              {server.serverId}
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                          Not Configured
                        </Badge>
                      </div>

                      {/* Configuration Code */}
                      {server.configSnippet && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs text-slate-400">
                              Configuration to add:
                            </label>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleCopyConfig(
                                  server.configSnippet!,
                                  server.serverName
                                )
                              }
                              className="text-slate-400 hover:text-white h-6"
                            >
                              <Copy className="w-3 h-3 mr-1" />
                              Copy
                            </Button>
                          </div>
                          <pre className="bg-slate-900/50 p-3 rounded-lg text-xs text-slate-300 overflow-x-auto border border-slate-600">
                            <code>{server.configSnippet}</code>
                          </pre>
                        </div>
                      )}

                      {/* Setup Instructions */}
                      {server.setupInstructions && (
                        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                          <p className="text-xs text-blue-300">
                            {server.setupInstructions}
                          </p>
                        </div>
                      )}

                      {/* Documentation Link */}
                      {server.documentationUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            window.open(server.documentationUrl, "_blank")
                          }
                          className="text-slate-300 border-slate-600 hover:bg-slate-700"
                        >
                          <ExternalLink className="w-3 h-3 mr-2" />
                          View Setup Documentation
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          {/* Re-upload Configuration Button */}
          {configLoaded && onUploadConfig && !showUploadSection && (
            <Button
              variant="outline"
              onClick={() => setShowUploadSection(true)}
              className="text-blue-400 border-blue-500/50 hover:bg-blue-500/10"
            >
              <Upload className="w-4 h-4 mr-2" />
              Re-upload Configuration
            </Button>
          )}

          {/* Cancel re-upload button */}
          {showUploadSection && (
            <Button
              variant="outline"
              onClick={() => {
                setShowUploadSection(false);
                setPastedJson("");
              }}
              className="text-slate-400 border-slate-600 hover:bg-slate-700"
            >
              Cancel Upload
            </Button>
          )}

          <Button
            variant="outline"
            onClick={handleRecheck}
            disabled={isRechecking || !configLoaded}
            className="text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            {isRechecking ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Rechecking...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Recheck Configuration
              </>
            )}
          </Button>
          <Button
            onClick={handleProceed}
            disabled={!allConfigured || !configLoaded}
            className={
              allConfigured && configLoaded
                ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white"
                : "bg-slate-600 text-slate-400 cursor-not-allowed"
            }
          >
            {!configLoaded ? (
              <>
                <AlertCircle className="w-4 h-4 mr-2" />
                Upload Configuration First
              </>
            ) : allConfigured ? (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Continue with Generation
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 mr-2" />
                Configure Servers First
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
