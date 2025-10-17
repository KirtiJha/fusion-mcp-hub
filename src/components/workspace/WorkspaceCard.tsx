"use client";

import { Workspace } from "@/types/workspace";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  Settings,
  MoreVertical,
  Trash2,
  UserPlus,
  Lock,
  Unlock,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface WorkspaceCardProps {
  workspace: Workspace;
  onEdit?: (workspace: Workspace) => void;
  onDelete?: (workspace: Workspace) => void;
  onInvite?: (workspace: Workspace) => void;
}

// Simple relative time helper
function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor(
    (now.getTime() - new Date(date).getTime()) / 1000
  );

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return `${Math.floor(diffInSeconds / 604800)}w ago`;
}

export function WorkspaceCard({
  workspace,
  onEdit,
  onDelete,
  onInvite,
}: WorkspaceCardProps) {
  const router = useRouter();
  const canManage =
    workspace.userRole === "owner" || workspace.userRole === "admin";

  const handleCardClick = () => {
    // Navigate to workspace detail page
    router.push(`/workspaces/${workspace.id}`);
  };

  return (
    <Card className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-all hover:shadow-lg hover:shadow-blue-500/10 group cursor-pointer">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div
            className="flex items-center space-x-3 flex-1"
            onClick={handleCardClick}
          >
            {/* Icon */}
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-2xl border border-slate-600 group-hover:scale-110 transition-transform">
              {workspace.icon || "👥"}
            </div>

            {/* Name and Description */}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-white truncate">
                {workspace.name}
              </h3>
              {workspace.description && (
                <p className="text-sm text-slate-400 line-clamp-2 mt-1">
                  {workspace.description}
                </p>
              )}
            </div>
          </div>

          {/* Actions Menu */}
          {canManage && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-slate-400 hover:text-white hover:bg-slate-700"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-slate-800 border-slate-700"
              >
                {onInvite && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onInvite(workspace);
                    }}
                    className="text-white hover:bg-slate-700 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Invite Members
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(workspace);
                    }}
                    className="text-white hover:bg-slate-700 cursor-pointer"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                )}
                {workspace.userRole === "owner" && onDelete && (
                  <>
                    <DropdownMenuSeparator className="bg-slate-700" />
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(workspace);
                      }}
                      className="text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Workspace
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Stats */}
        <div
          className="flex items-center justify-between text-sm"
          onClick={handleCardClick}
        >
          <div className="flex items-center space-x-4 text-slate-400">
            {/* Members */}
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4" />
              <span>{workspace.memberCount || 0} members</span>
            </div>

            {/* Personal/Team Badge */}
            <div className="flex items-center space-x-1">
              {workspace.isPersonal ? (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Personal</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Team</span>
                </>
              )}
            </div>
          </div>

          {/* Last Activity */}
          {workspace.updatedAt && (
            <div className="text-slate-500 text-xs">
              Updated {getRelativeTime(workspace.updatedAt)}
            </div>
          )}
        </div>

        {/* Role Badge */}
        <div className="mt-4 pt-4 border-t border-slate-700">
          <div className="flex items-center justify-between">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                workspace.userRole === "owner"
                  ? "bg-purple-500/20 text-purple-400"
                  : workspace.userRole === "admin"
                  ? "bg-blue-500/20 text-blue-400"
                  : workspace.userRole === "member"
                  ? "bg-green-500/20 text-green-400"
                  : "bg-slate-500/20 text-slate-400"
              }`}
            >
              {workspace.userRole?.toUpperCase()}
            </span>

            {/* Quick Stats */}
            {(workspace.projectCount !== undefined ||
              workspace.serverCount !== undefined) && (
              <div className="text-xs text-slate-400">
                {workspace.projectCount !== undefined &&
                  `${workspace.projectCount} projects`}
                {workspace.projectCount !== undefined &&
                  workspace.serverCount !== undefined &&
                  " • "}
                {workspace.serverCount !== undefined &&
                  `${workspace.serverCount} servers`}
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
