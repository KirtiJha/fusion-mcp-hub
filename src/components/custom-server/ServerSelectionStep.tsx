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
import { ArrowRight, Search, Server } from "lucide-react";
import { MCPServer } from "@/types/community";
import { SelectedServer } from "@/types/custom-server";
import { getTechIcon } from "@/utils/iconMapping";
import type { MCPServerDocument } from "@/types/community";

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

  return (
    <div className="space-y-6">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-purple-400" />
            Select MCP Servers
          </CardTitle>
          <p className="text-slate-400">
            Choose the MCP servers you want to include in your custom server.
            You&apos;ll be able to select specific tools from each server in the
            next step.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Search and Filter */}
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search servers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-slate-700 border-slate-600 text-white"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-48 bg-slate-700 border-slate-600 text-white">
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredServers.map((server) => {
              const selected = isServerSelected(server.id);
              return (
                <div
                  key={server.id}
                  className={`relative p-4 border rounded-lg cursor-pointer transition-all ${
                    selected
                      ? "bg-purple-500/10 border-purple-500/50 ring-1 ring-purple-500/20"
                      : "bg-slate-700/50 border-slate-600 hover:border-slate-500"
                  }`}
                  onClick={() => onServerSelect(server, !selected)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const techIcon = getTechIcon(
                          server.name,
                          server.category
                        );
                        const IconComponent = techIcon.icon;
                        return (
                          <div
                            className={`w-8 h-8 rounded-lg ${techIcon.bgColor} flex items-center justify-center`}
                          >
                            <IconComponent
                              className={`w-4 h-4 ${techIcon.color}`}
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
                      className="bg-slate-600 text-slate-200"
                    >
                      {server.tools.length} tools
                    </Badge>
                  </div>

                  <h3 className="font-semibold text-white mb-2">
                    {server.name}
                  </h3>
                  <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                    {server.description}
                  </p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    <Badge variant="outline" className="text-xs">
                      {server.category}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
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
            <div className="text-center py-12">
              <Server className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">
                No servers found matching your criteria.
              </p>
            </div>
          )}

          {/* Selection Summary */}
          {selectedServers.length > 0 && (
            <div className="bg-slate-700/30 rounded-lg p-4">
              <h4 className="font-medium text-white mb-2">
                Selected Servers ({selectedServers.length})
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedServers.map((server) => {
                  const serverInfo = servers.find(
                    (s) => s.id === server.serverId
                  );
                  return (
                    <Badge
                      key={server.serverId}
                      variant="secondary"
                      className="bg-purple-500/20 text-purple-200 border-purple-500/30"
                    >
                      {serverInfo?.icon} {server.serverName}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-end">
            <Button
              onClick={onNext}
              disabled={!canProceed}
              className="flex items-center gap-2"
            >
              Next: Select Tools
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
