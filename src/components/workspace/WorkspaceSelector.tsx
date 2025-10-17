"use client";

import { useState } from "react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { Workspace } from "@/types/workspace";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Plus, Users, User } from "lucide-react";
import { CreateWorkspaceDialog } from "./CreateWorkspaceDialog";

interface WorkspaceSelectorProps {
  value?: string;
  onChange: (workspace: Workspace | null) => void;
  className?: string;
}

export function WorkspaceSelector({
  value,
  onChange,
  className,
}: WorkspaceSelectorProps) {
  const { workspaces, loading, refreshWorkspaces } = useWorkspaceContext();
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const handleValueChange = (workspaceId: string) => {
    console.log("🔀 WorkspaceSelector handleValueChange:", workspaceId);
    console.log("📚 Workspaces in selector:", workspaces);

    if (workspaceId === "personal") {
      onChange(null);
      return;
    }

    const workspace = workspaces.find((ws) => ws.id === workspaceId);
    console.log("🔍 Found workspace in selector:", workspace);
    if (workspace) {
      onChange(workspace);
    }
  };

  const handleWorkspaceCreated = async (workspace: Workspace) => {
    // Refresh workspaces list to include the new one
    await refreshWorkspaces();
    onChange(workspace);
    setShowCreateDialog(false);
  };

  if (loading) {
    return (
      <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-800/50 animate-pulse">
        <div className="w-5 h-5 bg-gray-700 rounded"></div>
        <div className="w-32 h-4 bg-gray-700 rounded"></div>
      </div>
    );
  }

  return (
    <>
      <div className={`flex items-center space-x-2 ${className || ""}`}>
        <Select value={value || "personal"} onValueChange={handleValueChange}>
          <SelectTrigger className="w-[240px] bg-gray-800/50 border-gray-700 text-white hover:bg-gray-800/70 transition-colors">
            <SelectValue placeholder="Select workspace" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-700">
            {/* Personal Workspace Option */}
            <SelectItem
              value="personal"
              className="text-white hover:bg-gray-700 cursor-pointer"
            >
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-blue-400" />
                <span>Personal Workspace</span>
              </div>
            </SelectItem>

            {/* Team Workspaces */}
            {workspaces.map((workspace) => (
              <SelectItem
                key={workspace.id}
                value={workspace.id}
                className="text-white hover:bg-gray-700 cursor-pointer"
              >
                <div className="flex items-center justify-between w-full space-x-2">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-purple-400" />
                    <span>{workspace.name}</span>
                  </div>
                  {workspace.memberCount && workspace.memberCount > 1 && (
                    <span className="text-xs text-gray-400">
                      {workspace.memberCount} members
                    </span>
                  )}
                </div>
              </SelectItem>
            ))}

            {/* Create New Workspace */}
            <div className="border-t border-gray-700 mt-1 pt-1">
              <Button
                variant="ghost"
                className="w-full justify-start text-white hover:bg-gray-700 hover:text-white"
                onClick={() => setShowCreateDialog(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create New Workspace
              </Button>
            </div>
          </SelectContent>
        </Select>
      </div>

      {/* Create Workspace Dialog */}
      <CreateWorkspaceDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onWorkspaceCreated={handleWorkspaceCreated}
      />
    </>
  );
}
