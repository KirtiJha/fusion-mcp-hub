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
import { AlertCircle, Save, Loader2, Layers } from "lucide-react";
import { CompositionServer } from "@/types/composition";

interface SaveProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string, description: string) => Promise<void>;
  selectedServers: CompositionServer[];
  existingProfiles?: Array<{ name: string }>;
  isSaving?: boolean;
}

export function SaveProfileDialog({
  open,
  onOpenChange,
  onSave,
  selectedServers,
  existingProfiles = [],
  isSaving = false,
}: SaveProfileDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState("");

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setName("");
      setDescription("");
      setNameError("");
    }
  }, [open]);

  // Validate name
  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError("Profile name is required");
      return false;
    }

    if (value.trim().length < 3) {
      setNameError("Profile name must be at least 3 characters");
      return false;
    }

    // Check for duplicates (case-insensitive)
    const isDuplicate = existingProfiles.some(
      (profile) => profile.name.toLowerCase() === value.trim().toLowerCase()
    );

    if (isDuplicate) {
      setNameError("A profile with this name already exists");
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
      console.error("Error saving profile:", error);
    }
  };

  const totalTools = selectedServers.reduce(
    (sum, s) => sum + s.selectedTools.length,
    0
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl flex items-center gap-2">
            <Save className="w-5 h-5 text-blue-400" />
            Save Composition Profile
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Create a reusable profile from your current server configuration
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Profile Info Summary */}
          <div className="bg-slate-700/30 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Servers</span>
              <Badge
                variant="outline"
                className="text-slate-300 border-slate-600"
              >
                {selectedServers.length}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-400">Total Tools</span>
              <Badge
                variant="outline"
                className="text-slate-300 border-slate-600"
              >
                {totalTools}
              </Badge>
            </div>
          </div>

          {/* Profile Name */}
          <div className="space-y-2">
            <Label htmlFor="profile-name" className="text-slate-300">
              Profile Name <span className="text-red-400">*</span>
            </Label>
            <Input
              id="profile-name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g., GitHub + Salesforce Integration"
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
          </div>

          {/* Profile Description */}
          <div className="space-y-2">
            <Label htmlFor="profile-description" className="text-slate-300">
              Description <span className="text-slate-500">(Optional)</span>
            </Label>
            <Textarea
              id="profile-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this profile is used for..."
              className="bg-slate-700/50 border-slate-600 text-slate-200 placeholder:text-slate-500 min-h-[80px] resize-none"
              disabled={isSaving}
            />
            <p className="text-xs text-slate-500">
              Add details about the workflow or use case for this configuration
            </p>
          </div>

          {/* Server List Preview */}
          <div className="space-y-2">
            <Label className="text-slate-300 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Included Servers
            </Label>
            <div className="bg-slate-700/30 rounded-lg p-3 max-h-[150px] overflow-y-auto space-y-2">
              {selectedServers.map((server) => (
                <div
                  key={server.serverId}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-slate-300">{server.serverName}</span>
                  <Badge
                    variant="secondary"
                    className="text-xs bg-slate-600/50 text-slate-400"
                  >
                    {server.selectedTools.length} tools
                  </Badge>
                </div>
              ))}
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
            className="bg-blue-600 hover:bg-blue-500 text-white"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Profile
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
