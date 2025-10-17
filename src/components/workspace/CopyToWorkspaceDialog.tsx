"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Copy } from "lucide-react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { toast } from "sonner";

interface CopyToWorkspaceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resourceType: "custom-server" | "profile";
  resourceId: string;
  resourceName: string;
  currentWorkspaceId?: string;
  onSuccess?: () => void;
}

export function CopyToWorkspaceDialog({
  open,
  onOpenChange,
  resourceType,
  resourceId,
  resourceName,
  currentWorkspaceId,
  onSuccess,
}: CopyToWorkspaceDialogProps) {
  const { workspaces } = useWorkspaceContext();
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>("");
  const [isCopying, setIsCopying] = useState(false);

  // Filter out current workspace from available options
  const availableWorkspaces = workspaces.filter(
    (w) => w.id !== currentWorkspaceId
  );

  const handleCopy = async () => {
    if (!selectedWorkspace) {
      toast.error("Please select a workspace");
      return;
    }

    try {
      setIsCopying(true);

      const endpoint =
        resourceType === "custom-server"
          ? `/api/custom-servers/${resourceId}/copy`
          : `/api/composition/profiles/${resourceId}/copy`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetWorkspaceId: selectedWorkspace }),
      });

      const result = await response.json();

      if (result.success) {
        const targetWorkspace = workspaces.find(
          (w) => w.id === selectedWorkspace
        );
        toast.success(
          `${
            resourceType === "custom-server" ? "Server" : "Profile"
          } copied to ${targetWorkspace?.name}`
        );
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(result.error || "Failed to copy");
      }
    } catch (error) {
      console.error("❌ Error copying:", error);
      toast.error("An error occurred while copying");
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="w-5 h-5" />
            Copy to Workspace
          </DialogTitle>
          <DialogDescription>
            Copy &quot;{resourceName}&quot; to another workspace. This will
            create a duplicate that you can modify independently.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <label className="text-sm font-medium mb-2 block">
            Select Target Workspace
          </label>
          <Select
            value={selectedWorkspace}
            onValueChange={setSelectedWorkspace}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choose a workspace" />
            </SelectTrigger>
            <SelectContent>
              {availableWorkspaces.length === 0 ? (
                <div className="p-2 text-sm text-gray-500 text-center">
                  No other workspaces available
                </div>
              ) : (
                availableWorkspaces.map((workspace) => (
                  <SelectItem key={workspace.id} value={workspace.id}>
                    <div className="flex items-center gap-2">
                      <span>{workspace.icon}</span>
                      <span>{workspace.name}</span>
                    </div>
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleCopy}
            disabled={!selectedWorkspace || isCopying}
          >
            {isCopying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Copy {resourceType === "custom-server" ? "Server" : "Profile"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
