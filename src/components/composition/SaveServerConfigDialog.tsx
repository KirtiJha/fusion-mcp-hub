"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Package, Loader2, Server, Wrench } from "lucide-react";

interface SaveServerConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string, description: string) => Promise<void>;
  serverCount: number;
  toolCount: number;
  existingServers?: Array<{ name: string }>;
  isSaving?: boolean;
  suggestedName?: string;
}

export function SaveServerConfigDialog({
  open,
  onOpenChange,
  onSave,
  serverCount,
  toolCount,
  existingServers = [],
  isSaving = false,
  suggestedName = "",
}: SaveServerConfigDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState("");

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setName(suggestedName || "");
      setDescription("");
      setNameError("");
    }
  }, [open, suggestedName]);

  // Validate name
  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError("Server name is required");
      return false;
    }

    if (value.trim().length < 3) {
      setNameError("Server name must be at least 3 characters");
      return false;
    }

    // Check for duplicates (case-insensitive)
    const isDuplicate = existingServers.some(
      (server) => server.name.toLowerCase() === value.trim().toLowerCase()
    );

    if (isDuplicate) {
      setNameError("A server with this name already exists");
      return false;
    }

    // Validate server name format (alphanumeric, spaces, hyphens, underscores)
    const validNamePattern = /^[a-zA-Z0-9\s_-]+$/;
    if (!validNamePattern.test(value.trim())) {
      setNameError(
        "Server name can only contain letters, numbers, spaces, hyphens, and underscores"
      );
      return false;
    }

    setNameError("");
    return true;
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (nameError) {
      validateName(value);
    }
  };

  const handleSave = async () => {
    if (!validateName(name)) {
      return;
    }

    try {
      await onSave(name.trim(), description.trim());
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving server:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Package className="w-5 h-5 text-purple-400" />
            Configure Server Package
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Name your custom MCP server and provide details
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Server Info Summary */}
          <div className="bg-slate-700/30 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400 flex items-center gap-2">
                <Server className="w-4 h-4" />
                Source Servers
              </span>
              <Badge
                variant="outline"
                className="text-slate-300 border-slate-600"
              >
                {serverCount}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400 flex items-center gap-2">
                <Wrench className="w-4 h-4" />
                Total Tools
              </span>
              <Badge
                variant="outline"
                className="text-slate-300 border-slate-600"
              >
                {toolCount}
              </Badge>
            </div>
          </div>

          {/* Server Name */}
          <div className="space-y-2">
            <Label htmlFor="server-name" className="text-slate-300">
              Server Name <span className="text-red-400">*</span>
            </Label>
            <Input
              id="server-name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g., Custom Workflow Server"
              className={`bg-slate-700/50 border-slate-600 text-slate-200 placeholder:text-slate-500 ${
                nameError ? "border-red-500/50 focus:ring-red-500/30" : ""
              }`}
              disabled={isSaving}
              autoFocus
            />
            {nameError && (
              <div className="flex items-center gap-2 text-sm text-red-400">
                <AlertCircle className="w-4 h-4" />
                {nameError}
              </div>
            )}
            <p className="text-xs text-slate-500">
              This will be the name of your MCP server package
            </p>
          </div>

          {/* Server Description */}
          <div className="space-y-2">
            <Label htmlFor="server-description" className="text-slate-300">
              Description <span className="text-slate-500">(Optional)</span>
            </Label>
            <Textarea
              id="server-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this server does..."
              className="bg-slate-700/50 border-slate-600 text-slate-200 placeholder:text-slate-500 min-h-[80px] resize-none"
              disabled={isSaving}
            />
            <p className="text-xs text-slate-500">
              Add details about the server&apos;s purpose and functionality
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
            <div className="flex gap-2">
              <AlertCircle className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
              <div className="text-xs text-blue-300 space-y-1">
                <p className="font-medium">What happens next?</p>
                <p className="text-blue-400">
                  Your server will be generated with configuration files, bridge
                  code, and ready-to-use MCP setup. You can download it as a
                  package.
                </p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
            className="text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!name.trim() || !!nameError || isSaving}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Package className="w-4 h-4 mr-2" />
                Generate Server
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
