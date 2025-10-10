"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Search,
  Plus,
  Minus,
  Server,
  CheckCircle,
  AlertTriangle,
  Info,
  Filter,
  X,
  Settings,
} from "lucide-react";
import { MCPServer } from "@/types/community";
import { CompositionServer } from "@/types/composition";
import { ToolSelector } from "./ToolSelector";
import { CustomizeServerDialog } from "./CustomizeServerDialog";

interface ServerSelectionProps {
  servers: MCPServer[];
  selectedServers: CompositionServer[];
  onServerAdd: (server: MCPServer, selectedTools?: string[]) => void;
  onServerRemove: (serverId: string) => void;
  onToolsUpdate?: (serverId: string, selectedTools: string[]) => void;
  compatibilityInfo?: {
    score: number;
    issues: Array<{ type: "error" | "warning" | "info"; message: string }>;
  };
}

export function ServerSelection({
  servers,
  selectedServers,
  onServerAdd,
  onServerRemove,
  onToolsUpdate,
  compatibilityInfo,
}: ServerSelectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [toolSelectorOpen, setToolSelectorOpen] = useState(false);
  const [serverToAdd, setServerToAdd] = useState<MCPServer | null>(null);
  const [customizeDialogOpen, setCustomizeDialogOpen] = useState(false);
  const [serverToCustomize, setServerToCustomize] = useState<{
    server: MCPServer;
    compositionServer: CompositionServer;
  } | null>(null);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(servers.map((s) => s.category));
    return Array.from(cats).sort();
  }, [servers]);

  // Filter servers based on search and category
  const filteredServers = useMemo(() => {
    return servers.filter((server) => {
      const matchesSearch =
        searchQuery === "" ||
        server.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        server.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        server.tools.some((tool) =>
          tool.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const matchesCategory =
        categoryFilter.length === 0 || categoryFilter.includes(server.category);

      return matchesSearch && matchesCategory;
    });
  }, [servers, searchQuery, categoryFilter]);

  const isServerSelected = (serverId: string) => {
    return selectedServers.some((s) => s.serverId === serverId);
  };

  const handleServerToggle = (server: MCPServer) => {
    if (isServerSelected(server.id)) {
      onServerRemove(server.id);
    } else {
      // Open tool selector dialog
      setServerToAdd(server);
      setToolSelectorOpen(true);
    }
  };

  const handleToolSelectionConfirm = (selectedTools: string[]) => {
    if (serverToAdd) {
      onServerAdd(serverToAdd, selectedTools);
      setServerToAdd(null);
    }
  };

  const handleCustomizeServer = (serverId: string) => {
    const server = servers.find((s) => s.id === serverId);
    const compositionServer = selectedServers.find(
      (s) => s.serverId === serverId
    );

    if (server && compositionServer) {
      setServerToCustomize({ server, compositionServer });
      setCustomizeDialogOpen(true);
    }
  };

  const handleCustomizeSave = (updates: Partial<CompositionServer>) => {
    if (serverToCustomize && onToolsUpdate) {
      // Update the server with new settings
      if (updates.selectedTools) {
        onToolsUpdate(
          serverToCustomize.compositionServer.serverId,
          updates.selectedTools
        );
      }
      // Note: For alias and required updates, you might need to add those handlers
      // to the parent component or extend the onToolsUpdate function
    }
    setServerToCustomize(null);
  };

  const handleCategoryToggle = (category: string) => {
    setCategoryFilter((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const clearFilters = () => {
    setCategoryFilter([]);
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Header with search and filters */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">Select Servers</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
            {(categoryFilter.length > 0 || searchQuery) && (
              <Badge className="ml-2 bg-blue-500 text-white">
                {categoryFilter.length + (searchQuery ? 1 : 0)}
              </Badge>
            )}
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input
            placeholder="Search servers, tools, or descriptions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-slate-800/50 border-slate-600 text-slate-200 placeholder-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              title="Clear search"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-slate-800/30 rounded-lg p-4 border border-slate-700"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-slate-300">
                  Categories
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-slate-400 hover:text-slate-200"
                >
                  Clear all
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <label
                    key={category}
                    className="flex items-center space-x-2 cursor-pointer"
                  >
                    <Checkbox
                      checked={categoryFilter.includes(category)}
                      onCheckedChange={() => handleCategoryToggle(category)}
                      className="border-slate-500"
                    />
                    <span className="text-sm text-slate-300">{category}</span>
                  </label>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Compatibility status */}
      {compatibilityInfo && selectedServers.length > 1 && (
        <Card className="bg-slate-800/30 border-slate-700">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-300">
                Compatibility Analysis
              </h3>
              <div className="flex items-center space-x-2">
                <div
                  className={`w-3 h-3 rounded-full ${
                    compatibilityInfo.score >= 80
                      ? "bg-green-400"
                      : compatibilityInfo.score >= 60
                      ? "bg-yellow-400"
                      : "bg-red-400"
                  }`}
                />
                <span className="text-sm text-slate-300">
                  {compatibilityInfo.score}% Compatible
                </span>
              </div>
            </div>

            {compatibilityInfo.issues.length > 0 && (
              <div className="space-y-2">
                {compatibilityInfo.issues.map((issue, index) => (
                  <div
                    key={index}
                    className="flex items-start space-x-2 text-sm"
                  >
                    {issue.type === "error" && (
                      <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                    )}
                    {issue.type === "warning" && (
                      <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                    )}
                    {issue.type === "info" && (
                      <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    )}
                    <span
                      className={`${
                        issue.type === "error"
                          ? "text-red-300"
                          : issue.type === "warning"
                          ? "text-yellow-300"
                          : "text-blue-300"
                      }`}
                    >
                      {issue.message}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Selected servers */}
      {selectedServers.length > 0 && (
        <Card className="bg-slate-800/30 border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg text-white flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
              Selected Servers ({selectedServers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {selectedServers.map((selectedServer) => {
                const server = servers.find(
                  (s) => s.id === selectedServer.serverId
                );
                if (!server) return null;

                return (
                  <div
                    key={selectedServer.serverId}
                    className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-lg bg-gradient-to-br ${server.color} flex items-center justify-center text-lg`}
                      >
                        {server.icon}
                      </div>
                      <div>
                        <h4 className="font-medium text-white">
                          {server.name}
                        </h4>
                        <p className="text-xs text-slate-400">
                          {selectedServer.alias &&
                          selectedServer.alias !== server.name
                            ? `${selectedServer.alias} • ${selectedServer.selectedTools.length} tools`
                            : `${selectedServer.selectedTools.length} tools selected`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleCustomizeServer(selectedServer.serverId)
                        }
                        className="text-slate-400 hover:text-blue-400"
                        title="Customize server"
                      >
                        <Settings className="w-4 h-4" />
                      </Button>
                      <Badge
                        className={`text-xs ${
                          selectedServer.required
                            ? "bg-blue-500/20 text-blue-300"
                            : "bg-slate-600/20 text-slate-400"
                        }`}
                      >
                        {selectedServer.required ? "Required" : "Optional"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onServerRemove(selectedServer.serverId)}
                        className="text-slate-400 hover:text-red-400"
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available servers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredServers.map((server, index) => {
          const isSelected = isServerSelected(server.id);

          return (
            <motion.div
              key={server.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Card
                className={`h-full cursor-pointer transition-all duration-300 ${
                  isSelected
                    ? "bg-blue-500/10 border-blue-500/50 shadow-lg shadow-blue-500/10"
                    : "bg-slate-800/50 border-slate-700 hover:border-slate-600 hover:shadow-lg hover:shadow-blue-500/5"
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-lg bg-gradient-to-br ${server.color} flex items-center justify-center text-lg shadow-lg`}
                      >
                        {server.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white text-sm line-clamp-1">
                          {server.name}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {server.category}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleServerToggle(server)}
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      className={
                        isSelected
                          ? "bg-blue-600 hover:bg-blue-500 text-white border-0"
                          : "text-slate-300 border-slate-600 hover:bg-slate-700"
                      }
                    >
                      {isSelected ? (
                        <Minus className="w-3 h-3" />
                      ) : (
                        <Plus className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <p className="text-xs text-slate-300 line-clamp-2 mb-3">
                    {server.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                    <div className="flex items-center">
                      <Server className="w-3 h-3 mr-1" />
                      {server.tools.length} tools
                    </div>
                    <Badge className="text-xs bg-slate-700/50 text-slate-400 border-slate-600">
                      {server.version}
                    </Badge>
                  </div>

                  {/* Popular tools preview */}
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500">Popular tools:</p>
                    <div className="flex flex-wrap gap-1">
                      {server.tools.slice(0, 3).map((tool) => (
                        <Badge
                          key={tool.name}
                          variant="outline"
                          className="text-xs text-slate-400 border-slate-600 bg-slate-700/30"
                        >
                          {tool.name.replace(/^[a-z]+_/, "")}
                        </Badge>
                      ))}
                      {server.tools.length > 3 && (
                        <Badge
                          variant="outline"
                          className="text-xs text-slate-400 border-slate-600 bg-slate-700/30"
                        >
                          +{server.tools.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {filteredServers.length === 0 && (
        <div className="text-center py-12">
          <Server className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-300 mb-2">
            No servers found
          </h3>
          <p className="text-slate-500">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}

      {/* Tool Selector Dialog */}
      {serverToAdd && (
        <ToolSelector
          server={serverToAdd}
          open={toolSelectorOpen}
          onOpenChange={(open) => {
            setToolSelectorOpen(open);
            if (!open) setServerToAdd(null);
          }}
          onConfirm={handleToolSelectionConfirm}
        />
      )}

      {/* Customize Server Dialog */}
      {serverToCustomize && (
        <CustomizeServerDialog
          server={serverToCustomize.server}
          compositionServer={serverToCustomize.compositionServer}
          open={customizeDialogOpen}
          onOpenChange={(open) => {
            setCustomizeDialogOpen(open);
            if (!open) setServerToCustomize(null);
          }}
          onSave={handleCustomizeSave}
        />
      )}
    </div>
  );
}
