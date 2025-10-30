"use client";

import { useState } from "react";
import { usePlayground } from "@/contexts/PlaygroundContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Plus, X, Check, Server, Key, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MCPServer } from "@/types/community";

export default function ServerSelectionPanel() {
  const { session, addServer, removeServer, toggleServerEnabled, toggleTool, updateServerAuth } = usePlayground();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [authDialogServer, setAuthDialogServer] = useState<string | null>(null);

  const serverConfig = authDialogServer 
    ? session.servers.find(s => s.server.id === authDialogServer)
    : null;

  return (
    <div className="bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">MCP Servers</h2>
        <Button
          size="sm"
          onClick={() => setShowAddDialog(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add
        </Button>
      </div>

      {session.servers.length === 0 ? (
        <div className="text-center py-12">
          <Server className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-sm mb-4">
            No servers added yet
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAddDialog(true)}
            className="border-gray-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Server
          </Button>
        </div>
      ) : (
        <ScrollArea className="h-[calc(100vh-250px)]">
          <Accordion type="multiple" className="space-y-2">
            {session.servers.map((serverConfig) => (
              <AccordionItem
                key={serverConfig.server.id}
                value={serverConfig.server.id}
                className="border border-gray-800 rounded-lg overflow-hidden"
              >
                <div className="flex items-center justify-between px-4 py-3 bg-gray-800/50">
                  <div className="flex items-center space-x-3 flex-1">
                    <Switch
                      checked={serverConfig.enabled}
                      onCheckedChange={() => toggleServerEnabled(serverConfig.server.id)}
                      className="data-[state=checked]:bg-blue-600"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {serverConfig.server.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {serverConfig.selectedTools.length} tools selected
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setAuthDialogServer(serverConfig.server.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Key className={`w-4 h-4 ${serverConfig.authConfig ? 'text-green-500' : 'text-gray-500'}`} />
                    </Button>
                    <AccordionTrigger className="h-8 w-8 p-0" />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeServer(serverConfig.server.id)}
                      className="h-8 w-8 p-0 text-gray-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <AccordionContent className="px-4 py-3 bg-gray-900/30">
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 mb-3">Select tools to use:</p>
                    {serverConfig.server.tools?.map((tool) => (
                      <label
                        key={tool.name}
                        className="flex items-start space-x-3 p-2 rounded hover:bg-gray-800/50 cursor-pointer"
                      >
                        <div className="mt-0.5">
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              serverConfig.selectedTools.includes(tool.name)
                                ? 'bg-blue-600 border-blue-600'
                                : 'border-gray-600'
                            }`}
                            onClick={() => toggleTool(serverConfig.server.id, tool.name)}
                          >
                            {serverConfig.selectedTools.includes(tool.name) && (
                              <Check className="w-3 h-3 text-white" />
                            )}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white">{tool.name}</p>
                          <p className="text-xs text-gray-500 mt-1">{tool.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </ScrollArea>
      )}

      {/* Add Server Dialog */}
      <AddServerDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onAdd={(server) => {
          addServer(server);
          setShowAddDialog(false);
        }}
      />

      {/* Auth Config Dialog */}
      {serverConfig && (
        <Dialog open={authDialogServer !== null} onOpenChange={() => setAuthDialogServer(null)}>
          <DialogContent className="bg-gray-900 border-gray-800">
            <DialogHeader>
              <DialogTitle className="text-white">
                Configure Authentication: {serverConfig.server.name}
              </DialogTitle>
            </DialogHeader>
            <AuthConfigForm
              serverConfig={serverConfig}
              onSave={(authConfig) => {
                updateServerAuth(serverConfig.server.id, authConfig);
                setAuthDialogServer(null);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// Add Server Dialog Component
function AddServerDialog({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (server: MCPServer) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  // TODO: Fetch available servers from API
  const availableServers: MCPServer[] = [];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900 border-gray-800 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-white">Add MCP Server</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            placeholder="Search servers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-gray-800 border-gray-700 text-white"
          />
          <ScrollArea className="h-96">
            <div className="space-y-2">
              {availableServers.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400 text-sm">
                    No servers available. Visit the Servers page to browse available servers.
                  </p>
                </div>
              ) : (
                availableServers.map((server) => (
                  <div
                    key={server.id}
                    className="p-4 bg-gray-800/50 rounded-lg border border-gray-700 hover:border-gray-600 cursor-pointer"
                    onClick={() => onAdd(server)}
                  >
                    <h3 className="text-sm font-medium text-white">{server.name}</h3>
                    <p className="text-xs text-gray-400 mt-1">{server.description}</p>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Auth Config Form Component
function AuthConfigForm({
  serverConfig,
  onSave,
}: {
  serverConfig: { server: MCPServer; authConfig?: { type: string; apiKey?: string; credentials?: Record<string, string> } };
  onSave: (authConfig: { type: "apiKey" | "oauth" | "basic" | "custom"; apiKey?: string; credentials?: Record<string, string> }) => void;
}) {
  const [apiKey, setApiKey] = useState(serverConfig.authConfig?.apiKey || "");

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm text-gray-300 mb-2 block">API Key</label>
        <Input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Enter your API key..."
          className="bg-gray-800 border-gray-700 text-white"
        />
      </div>
      <Button
        onClick={() => onSave({ type: "apiKey", apiKey })}
        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
      >
        Save Configuration
      </Button>
    </div>
  );
}
