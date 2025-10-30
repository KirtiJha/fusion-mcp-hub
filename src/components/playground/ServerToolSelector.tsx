"use client";

import { useState, useEffect } from "react";
import { usePlayground } from "@/contexts/PlaygroundContext";
import { MCPServer } from "@/types/community";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, X, Search, Loader2, Cloud, Laptop, Wifi } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface ServerToolSelectorProps {
  availableServers: MCPServer[];
}

interface ToolInfo {
  name: string;
  description?: string;
  inputSchema?: Record<string, unknown>;
}

export default function ServerToolSelector({
  availableServers,
}: ServerToolSelectorProps) {
  const { session, addServer, removeServer, toggleTool } = usePlayground();
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [serverTools, setServerTools] = useState<Map<string, ToolInfo[]>>(
    new Map()
  );
  const [loadingTools, setLoadingTools] = useState<Set<string>>(new Set());

  // Filter servers based on search
  const filteredServers = availableServers.filter(
    (server) =>
      server.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      server.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Fetch tools for a server when it's added
  const handleAddServer = async (server: MCPServer) => {
    addServer(server);
    setOpen(false);
    setSearchTerm("");

    // Fetch tools for this server from the actual MCP server
    await fetchServerTools(server.id);
  };

  // Fetch tools from the MCP server via our API
  const fetchServerTools = async (serverId: string) => {
    setLoadingTools((prev) => new Set(prev).add(serverId));

    try {
      const response = await fetch(`/api/playground/server-tools`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serverId }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.tools) {
          setServerTools((prev) => new Map(prev).set(serverId, data.tools));
        }
      }
    } catch (error) {
      console.error("Failed to fetch tools:", error);
      // Set empty array if fetching fails
      setServerTools((prev) => new Map(prev).set(serverId, []));
    } finally {
      setLoadingTools((prev) => {
        const next = new Set(prev);
        next.delete(serverId);
        return next;
      });
    }
  };

  // Fetch tools for servers that are already in the session
  useEffect(() => {
    session.servers.forEach((serverConfig) => {
      if (
        !serverTools.has(serverConfig.server.id) &&
        !loadingTools.has(serverConfig.server.id)
      ) {
        fetchServerTools(serverConfig.server.id);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.servers]);

  return (
    <div className="space-y-4">
      {/* Add Server Button */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="w-full border-gray-700 hover:border-gray-600 bg-gray-800/50 text-gray-300"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Server
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add MCP Server</DialogTitle>
            <DialogDescription className="text-gray-400">
              Select a server to add to your playground session
            </DialogDescription>
          </DialogHeader>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search servers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-800 border-gray-700 text-white"
            />
          </div>

          {/* Server List */}
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-2">
              {filteredServers.map((server) => (
                <button
                  key={server.id}
                  onClick={() => handleAddServer(server)}
                  className="w-full text-left p-4 rounded-lg bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 transition-colors"
                  disabled={session.servers.some(
                    (s) => s.server.id === server.id
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-white">{server.name}</h3>
                      <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                        {server.description}
                      </p>
                      {server.category && (
                        <span className="inline-block mt-2 px-2 py-1 text-xs bg-blue-500/20 text-blue-400 rounded">
                          {server.category}
                        </span>
                      )}
                    </div>
                    {session.servers.some((s) => s.server.id === server.id) && (
                      <span className="text-xs text-green-400 ml-2">Added</span>
                    )}
                  </div>
                </button>
              ))}

              {filteredServers.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No servers found
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Added Servers List */}
      {session.servers.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          No servers added yet
        </div>
      ) : (
        <Accordion type="multiple" className="space-y-2">
          {session.servers.map((serverConfig) => {
            const tools = serverTools.get(serverConfig.server.id) || [];
            const isLoading = loadingTools.has(serverConfig.server.id);

            return (
              <AccordionItem
                key={serverConfig.server.id}
                value={serverConfig.server.id}
                className="border border-gray-800 rounded-lg bg-gray-800/30 px-3"
              >
                <div className="flex items-center justify-between pr-2">
                  <AccordionTrigger className="flex-1 text-sm font-medium text-white hover:no-underline py-3">
                    <div className="flex items-center space-x-2">
                      <span>{serverConfig.server.name}</span>
                      
                      {/* Connection Mode Badge */}
                      {serverConfig.connectionMode === "server-side" && (
                        <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30">
                          <Cloud className="w-3 h-3 mr-1" />
                          Server-Side
                        </Badge>
                      )}
                      {serverConfig.connectionMode === "client-side" && (
                        <Badge variant="outline" className="text-xs bg-green-500/10 text-green-400 border-green-500/30">
                          <Laptop className="w-3 h-3 mr-1" />
                          Client-Side
                        </Badge>
                      )}
                      {serverConfig.connectionMode === "proxy" && (
                        <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-400 border-purple-500/30">
                          <Wifi className="w-3 h-3 mr-1" />
                          Proxy
                        </Badge>
                      )}
                      
                      <span className="text-xs text-gray-400">
                        ({serverConfig.selectedTools.length}/{tools.length}{" "}
                        tools)
                      </span>
                    </div>
                  </AccordionTrigger>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeServer(serverConfig.server.id);
                    }}
                    className="h-6 w-6 p-0 text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                <AccordionContent className="pb-3">
                  <div className="space-y-2 mt-2">
                    {/* Connection Details */}
                    <div className="mb-3 p-2 bg-gray-800/50 rounded border border-gray-700">
                      <div className="text-xs font-medium text-gray-400 mb-1">Connection Mode:</div>
                      <div className="flex items-center space-x-2">
                        {serverConfig.connectionMode === "server-side" && (
                          <>
                            <Cloud className="w-3 h-3 text-blue-400" />
                            <span className="text-xs text-blue-400">Server-Side</span>
                            <span className="text-xs text-gray-500">- API connects to remote server</span>
                          </>
                        )}
                        {serverConfig.connectionMode === "client-side" && (
                          <>
                            <Laptop className="w-3 h-3 text-green-400" />
                            <span className="text-xs text-green-400">Client-Side</span>
                            <span className="text-xs text-gray-500">- Browser connects to localhost</span>
                          </>
                        )}
                        {serverConfig.connectionMode === "proxy" && (
                          <>
                            <Wifi className="w-3 h-3 text-purple-400" />
                            <span className="text-xs text-purple-400">Proxy</span>
                            <span className="text-xs text-gray-500">- Via fusion-mcp-proxy</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-gray-400 mb-2">
                      Available Tools:
                    </div>

                    {isLoading ? (
                      <div className="flex items-center justify-center py-4">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                        <span className="ml-2 text-sm text-gray-400">
                          Loading tools...
                        </span>
                      </div>
                    ) : tools.length > 0 ? (
                      tools.map((tool) => (
                        <div
                          key={tool.name}
                          className="flex items-start space-x-2 p-2 rounded hover:bg-gray-700/30"
                        >
                          <Checkbox
                            id={`${serverConfig.server.id}-${tool.name}`}
                            checked={serverConfig.selectedTools.includes(
                              tool.name
                            )}
                            onCheckedChange={() =>
                              toggleTool(serverConfig.server.id, tool.name)
                            }
                            className="mt-0.5"
                          />
                          <label
                            htmlFor={`${serverConfig.server.id}-${tool.name}`}
                            className="text-sm text-gray-300 cursor-pointer flex-1"
                          >
                            <div className="font-medium">{tool.name}</div>
                            {tool.description && (
                              <div className="text-xs text-gray-500 mt-0.5">
                                {tool.description}
                              </div>
                            )}
                          </label>
                        </div>
                      ))
                    ) : (
                      <div className="text-xs text-gray-500 italic py-2">
                        No tools available for this server
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </div>
  );
}
