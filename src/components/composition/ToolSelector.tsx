"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, X, CheckCircle, Wrench } from "lucide-react";
import { MCPServer } from "@/types/community";

interface ToolSelectorProps {
  server: MCPServer;
  preselectedTools?: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (selectedTools: string[]) => void;
}

export function ToolSelector({
  server,
  preselectedTools = [],
  open,
  onOpenChange,
  onConfirm,
}: ToolSelectorProps) {
  const [selectedTools, setSelectedTools] = useState<Set<string>>(
    new Set(
      preselectedTools.length > 0
        ? preselectedTools
        : server.tools.slice(0, 3).map((t) => t.name)
    )
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = useMemo(() => {
    if (!searchQuery) return server.tools;

    const query = searchQuery.toLowerCase();
    return server.tools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query)
    );
  }, [server.tools, searchQuery]);

  const toggleTool = (toolName: string) => {
    const newSelected = new Set(selectedTools);
    if (newSelected.has(toolName)) {
      newSelected.delete(toolName);
    } else {
      newSelected.add(toolName);
    }
    setSelectedTools(newSelected);
  };

  const selectAll = () => {
    setSelectedTools(new Set(filteredTools.map((t) => t.name)));
  };

  const selectNone = () => {
    setSelectedTools(new Set());
  };

  const handleConfirm = () => {
    onConfirm(Array.from(selectedTools));
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[80vh] bg-slate-800 border-slate-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-xl">
            Select Tools from {server.name}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Choose which tools you want to include in your workflow
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search and Actions */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-700/50 border-slate-600 text-slate-200"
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
            <Button
              variant="outline"
              size="sm"
              onClick={selectAll}
              className="text-slate-300 border-slate-600"
            >
              Select All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={selectNone}
              className="text-slate-300 border-slate-600"
            >
              Clear
            </Button>
          </div>

          {/* Selected Count */}
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Wrench className="w-4 h-4" />
              <span>
                {selectedTools.size} of {server.tools.length} tools selected
              </span>
            </div>
            {filteredTools.length < server.tools.length && (
              <Badge
                variant="outline"
                className="text-slate-400 border-slate-600"
              >
                Showing {filteredTools.length} results
              </Badge>
            )}
          </div>

          {/* Tools List */}
          <div className="h-[400px] overflow-y-auto pr-4">
            <div className="space-y-2">
              {filteredTools.map((tool, index) => {
                const isSelected = selectedTools.has(tool.name);

                return (
                  <motion.div
                    key={tool.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    <label
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                        isSelected
                          ? "bg-blue-500/10 border-blue-500/50"
                          : "bg-slate-700/30 border-slate-600 hover:border-slate-500"
                      }`}
                    >
                      <div className="flex items-center h-5">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleTool(tool.name)}
                          className="border-slate-500"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">
                            {tool.name}
                          </span>
                          {isSelected && (
                            <CheckCircle className="w-4 h-4 text-blue-400" />
                          )}
                        </div>
                        <p className="text-sm text-slate-400 line-clamp-2">
                          {tool.description}
                        </p>
                        {tool.parameters && tool.parameters.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {tool.parameters.slice(0, 3).map((param, idx) => (
                              <Badge
                                key={`${tool.name}-param-${idx}`}
                                variant="outline"
                                className="text-xs text-slate-400 border-slate-600"
                              >
                                {param}
                              </Badge>
                            ))}
                            {tool.parameters.length > 3 && (
                              <Badge
                                variant="outline"
                                className="text-xs text-slate-400 border-slate-600"
                              >
                                +{tool.parameters.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </label>
                  </motion.div>
                );
              })}
            </div>

            {filteredTools.length === 0 && (
              <div className="text-center py-12">
                <Search className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-300 mb-2">
                  No tools found
                </h3>
                <p className="text-slate-500">Try a different search term</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-700">
            <p className="text-sm text-slate-400">
              {selectedTools.size === 0 && (
                <span className="text-yellow-400">
                  Please select at least one tool
                </span>
              )}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="text-slate-300 border-slate-600"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={selectedTools.size === 0}
                className="bg-blue-600 hover:bg-blue-500 text-white"
              >
                Confirm Selection ({selectedTools.size})
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
