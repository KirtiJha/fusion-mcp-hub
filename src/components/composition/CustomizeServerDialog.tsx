"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Settings, Wrench, CheckCircle } from "lucide-react";
import { MCPServer } from "@/data/mcpServers";
import { CompositionServer } from "@/types/composition";

interface CustomizeServerDialogProps {
  server: MCPServer;
  compositionServer: CompositionServer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updates: Partial<CompositionServer>) => void;
}

export function CustomizeServerDialog({
  server,
  compositionServer,
  open,
  onOpenChange,
  onSave,
}: CustomizeServerDialogProps) {
  const [alias, setAlias] = useState(compositionServer.alias || server.name);
  const [selectedTools, setSelectedTools] = useState<Set<string>>(
    new Set(compositionServer.selectedTools)
  );
  const [required, setRequired] = useState(compositionServer.required);

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setAlias(compositionServer.alias || server.name);
      setSelectedTools(new Set(compositionServer.selectedTools));
      setRequired(compositionServer.required);
    }
  }, [open, compositionServer, server.name]);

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
    setSelectedTools(new Set(server.tools.map((t) => t.name)));
  };

  const selectNone = () => {
    setSelectedTools(new Set());
  };

  const handleSave = () => {
    onSave({
      alias,
      selectedTools: Array.from(selectedTools),
      required,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] bg-slate-800 border-slate-700 text-white">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" />
            Customize {server.name}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Configure server settings and select tools
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Server Settings */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="alias" className="text-slate-300">
                Server Alias
              </Label>
              <Input
                id="alias"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="Enter custom name"
                className="bg-slate-700/50 border-slate-600 text-slate-200"
              />
              <p className="text-xs text-slate-400">
                This name will be used in your MCP configuration
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="required"
                checked={required}
                onCheckedChange={(checked) => setRequired(checked as boolean)}
                className="border-slate-500"
              />
              <label
                htmlFor="required"
                className="text-sm text-slate-300 cursor-pointer"
              >
                Mark as required server
              </label>
            </div>
          </div>

          {/* Tool Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-slate-300 flex items-center gap-2">
                <Wrench className="w-4 h-4" />
                Select Tools ({selectedTools.size} of {server.tools.length})
              </Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={selectAll}
                  className="text-slate-300 border-slate-600 h-7 text-xs"
                >
                  All
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={selectNone}
                  className="text-slate-300 border-slate-600 h-7 text-xs"
                >
                  None
                </Button>
              </div>
            </div>

            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
              {server.tools.map((tool) => {
                const isSelected = selectedTools.has(tool.name);

                return (
                  <label
                    key={tool.name}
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
                        <span className="font-medium text-sm text-white">
                          {tool.name}
                        </span>
                        {isSelected && (
                          <CheckCircle className="w-3 h-3 text-blue-400" />
                        )}
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1">
                        {tool.description}
                      </p>
                      {tool.parameters && tool.parameters.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {tool.parameters.slice(0, 2).map((param, idx) => (
                            <Badge
                              key={`${tool.name}-${idx}`}
                              variant="outline"
                              className="text-xs text-slate-400 border-slate-600"
                            >
                              {param}
                            </Badge>
                          ))}
                          {tool.parameters.length > 2 && (
                            <Badge
                              variant="outline"
                              className="text-xs text-slate-400 border-slate-600"
                            >
                              +{tool.parameters.length - 2}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-700">
            <p className="text-sm text-slate-400">
              {selectedTools.size === 0 && (
                <span className="text-yellow-400">
                  Select at least one tool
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
                onClick={handleSave}
                disabled={selectedTools.size === 0 || !alias.trim()}
                className="bg-blue-600 hover:bg-blue-500 text-white"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
