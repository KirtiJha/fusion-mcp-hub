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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Zap,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { MCPServer, Tool } from "@/types/community";
import { SelectedServer, SelectedTool } from "@/types/custom-server";

interface ToolSelectionStepProps {
  servers: MCPServer[];
  selectedServers: SelectedServer[];
  onSelectionChange: (servers: SelectedServer[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ToolSelectionStep({
  servers,
  selectedServers,
  onSelectionChange,
  onNext,
  onBack,
}: ToolSelectionStepProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const availableServers = servers.filter((server) =>
    selectedServers.some((s) => s.serverId === server.id)
  );

  const handleToolSelect = (
    serverId: string,
    tool: Tool,
    selected: boolean
  ) => {
    const updatedServers = selectedServers.map((server) => {
      if (server.serverId === serverId) {
        const selectedTool: SelectedTool = {
          name: tool.name,
          description: tool.description,
          parameters: tool.parameters || [],
          example: tool.example,
          serverId,
          serverName: server.serverName,
        };

        return {
          ...server,
          tools: selected
            ? [...server.tools, selectedTool]
            : server.tools.filter((t) => t.name !== tool.name),
        };
      }
      return server;
    });

    onSelectionChange(updatedServers);
  };

  const handleSelectAllForServer = (
    serverId: string,
    server: MCPServer,
    selected: boolean
  ) => {
    const updatedServers = selectedServers.map((selectedServer) => {
      if (selectedServer.serverId === serverId) {
        if (selected) {
          // Select all tools
          const allTools: SelectedTool[] = server.tools.map((tool: Tool) => ({
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters || [],
            example: tool.example,
            serverId,
            serverName: selectedServer.serverName,
          }));
          return {
            ...selectedServer,
            tools: allTools,
          };
        } else {
          // Deselect all tools
          return {
            ...selectedServer,
            tools: [],
          };
        }
      }
      return selectedServer;
    });

    onSelectionChange(updatedServers);
  };

  const isToolSelected = (serverId: string, toolName: string): boolean => {
    const server = selectedServers.find((s) => s.serverId === serverId);
    return server?.tools.some((t) => t.name === toolName) || false;
  };

  const filteredServers = availableServers.filter((server: MCPServer) => {
    const matchesSearch =
      server.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      server.tools.some((tool: Tool) =>
        tool.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    const matchesCategory =
      categoryFilter === "all" || server.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalSelectedTools = selectedServers.reduce(
    (total, server) => total + server.tools.length,
    0
  );
  const canProceed = totalSelectedTools > 0;

  const getSelectedToolsForServer = (serverId: string): number => {
    const server = selectedServers.find((s) => s.serverId === serverId);
    return server?.tools.length || 0;
  };

  const categories = [...new Set(servers.map((server) => server.category))];

  return (
    <div className="space-y-4">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-white flex items-center gap-2 text-base">
            <Zap className="w-4 h-4 text-purple-400" />
            Select Tools from Servers
          </CardTitle>
          <p className="text-slate-400 text-sm">
            Choose specific tools from your selected servers. You can select
            individual tools or all tools from a server.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
              <Input
                placeholder="Search tools..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-slate-700 border-slate-600 text-white text-sm h-9"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white text-sm h-9">
                <SelectValue placeholder="Filter by category" />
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

          {/* Summary */}
          <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-xl font-bold text-purple-400">
                  {availableServers.length}
                </p>
                <p className="text-slate-400 text-xs">Available Servers</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-purple-400">
                  {totalSelectedTools}
                </p>
                <p className="text-slate-400 text-xs">Selected Tools</p>
              </div>
            </div>
            {totalSelectedTools > 0 && (
              <Badge
                variant="secondary"
                className="text-green-400 border-green-400 text-xs px-2 py-0.5"
              >
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Ready to configure
              </Badge>
            )}
          </div>

          {/* Servers and Tools */}
          {filteredServers.length === 0 ? (
            <div className="text-center py-8">
              <Circle className="w-10 h-10 text-slate-500 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-slate-400 mb-2">
                No servers match your search
              </h3>
              <p className="text-slate-500 text-sm">
                Try adjusting your search terms or filters.
              </p>
            </div>
          ) : (
            <Accordion type="multiple" className="space-y-3">
              {filteredServers.map((server) => {
                const selectedToolsCount = getSelectedToolsForServer(server.id);
                const allToolsSelected =
                  selectedToolsCount === server.tools.length;

                return (
                  <AccordionItem
                    key={server.id}
                    value={server.id}
                    className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 border border-slate-600 rounded-lg overflow-hidden hover:from-slate-700/60 hover:to-slate-800/60 transition-all"
                  >
                    <AccordionTrigger className="px-4 py-3 hover:no-underline">
                      <div className="flex items-center justify-between w-full pr-3">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{server.icon}</span>
                          <div className="text-left">
                            <h3 className="font-semibold text-white text-sm">
                              {server.name}
                            </h3>
                            <p className="text-slate-400 text-xs">
                              {server.category}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Badge variant="outline" className="text-slate-300 text-xs px-1.5 py-0.5">
                            {selectedToolsCount}/{server.tools.length} tools
                          </Badge>
                          <div className="flex items-center gap-1.5">
                            <Checkbox
                              checked={allToolsSelected}
                              onCheckedChange={(checked) =>
                                handleSelectAllForServer(
                                  server.id,
                                  server,
                                  !!checked
                                )
                              }
                              onClick={(e) => e.stopPropagation()}
                              className="border-2 border-slate-400 data-[state=unchecked]:bg-slate-700/50"
                            />
                            <span className="text-xs text-slate-400">
                              Select All
                            </span>
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                        {server.tools
                          .filter(
                            (tool: Tool) =>
                              tool.name
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase()) ||
                              tool.description
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase())
                          )
                          .map((tool: Tool) => {
                            const isSelected = isToolSelected(
                              server.id,
                              tool.name
                            );

                            return (
                              <div
                                key={tool.name}
                                className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                                  isSelected
                                    ? "bg-purple-500/20 border-purple-500"
                                    : "bg-gradient-to-br from-slate-800/40 to-slate-900/40 border-slate-600 hover:from-slate-700/60 hover:to-slate-800/60 hover:border-slate-500"
                                }`}
                                onClick={() =>
                                  handleToolSelect(server.id, tool, !isSelected)
                                }
                              >
                                <div className="flex items-start gap-2">
                                  <Checkbox
                                    checked={isSelected}
                                    onChange={() => {}}
                                    className="mt-0.5 border-2 border-slate-400 data-[state=unchecked]:bg-slate-700/50"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-white text-xs truncate">
                                      {tool.name}
                                    </h4>
                                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                                      {tool.description}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}

          {/* Navigation */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={onBack}
              className="flex items-center gap-2 text-sm h-9"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </Button>
            <Button
              onClick={onNext}
              disabled={!canProceed}
              className="flex items-center gap-2 text-sm h-9"
            >
              Next: Configure
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
