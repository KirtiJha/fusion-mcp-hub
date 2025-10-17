"use client";

import { WorkspaceMember, WorkspaceRole } from "@/types/workspace";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MoreVertical,
  Crown,
  Shield,
  User,
  Eye,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";

interface MemberListProps {
  members: WorkspaceMember[];
  currentUserId: string;
  currentUserRole: WorkspaceRole;
  onRoleChange?: (memberId: string, newRole: WorkspaceRole) => Promise<void>;
  onRemoveMember?: (memberId: string) => Promise<void>;
}

// Helper to get role icon
function getRoleIcon(role: WorkspaceRole) {
  switch (role) {
    case "owner":
      return <Crown className="w-4 h-4 text-purple-400" />;
    case "admin":
      return <Shield className="w-4 h-4 text-blue-400" />;
    case "member":
      return <User className="w-4 h-4 text-green-400" />;
    case "viewer":
      return <Eye className="w-4 h-4 text-gray-400" />;
  }
}

// Helper to get role badge class
function getRoleBadgeClass(role: WorkspaceRole) {
  switch (role) {
    case "owner":
      return "bg-purple-500/20 text-purple-400 border-purple-500/30";
    case "admin":
      return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "member":
      return "bg-green-500/20 text-green-400 border-green-500/30";
    case "viewer":
      return "bg-gray-500/20 text-gray-400 border-gray-500/30";
  }
}

// Helper to get initials
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// Helper to get relative time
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

export function MemberList({
  members,
  currentUserId,
  currentUserRole,
  onRoleChange,
  onRemoveMember,
}: MemberListProps) {
  const [updatingMemberId, setUpdatingMemberId] = useState<string | null>(null);

  const canManageMembers =
    currentUserRole === "owner" || currentUserRole === "admin";

  const handleRoleChange = async (memberId: string, newRole: WorkspaceRole) => {
    if (!onRoleChange) return;

    setUpdatingMemberId(memberId);
    try {
      await onRoleChange(memberId, newRole);
    } finally {
      setUpdatingMemberId(null);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!onRemoveMember) return;

    if (!confirm("Are you sure you want to remove this member?")) return;

    setUpdatingMemberId(memberId);
    try {
      await onRemoveMember(memberId);
    } finally {
      setUpdatingMemberId(null);
    }
  };

  return (
    <div className="space-y-2">
      {members.map((member) => {
        const isCurrentUser = member.userId === currentUserId;
        const canModify =
          canManageMembers &&
          !isCurrentUser &&
          member.role !== "owner" &&
          member.status === "active";
        const isUpdating = updatingMemberId === member.id;

        return (
          <div
            key={member.id}
            className="flex items-center justify-between p-4 rounded-lg bg-gray-800 border border-gray-700 hover:border-gray-600 transition-colors"
          >
            <div className="flex items-center space-x-4 flex-1 min-w-0">
              {/* Avatar */}
              <Avatar className="w-10 h-10">
                <AvatarImage
                  src={`https://avatar.vercel.sh/${member.userEmail}`}
                />
                <AvatarFallback className="bg-gray-700 text-white">
                  {getInitials(member.userName)}
                </AvatarFallback>
              </Avatar>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <h4 className="text-sm font-medium text-white truncate">
                    {member.userName}
                    {isCurrentUser && (
                      <span className="ml-2 text-xs text-gray-400">(You)</span>
                    )}
                  </h4>
                  {member.status === "invited" && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                      Pending
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-400 truncate">
                  {member.userEmail}
                </p>
                {member.lastActiveAt && (
                  <p className="text-xs text-gray-500 mt-0.5">
                    Active {getRelativeTime(member.lastActiveAt)}
                  </p>
                )}
              </div>
            </div>

            {/* Role and Actions */}
            <div className="flex items-center space-x-3">
              {/* Role Badge/Selector */}
              {canModify && !isUpdating ? (
                <Select
                  value={member.role}
                  onValueChange={(value) =>
                    handleRoleChange(member.id, value as WorkspaceRole)
                  }
                >
                  <SelectTrigger className="w-32 bg-gray-700 border-gray-600 text-white">
                    <div className="flex items-center space-x-2">
                      {getRoleIcon(member.role)}
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem
                      value="admin"
                      className="text-white hover:bg-gray-700"
                    >
                      <div className="flex items-center space-x-2">
                        <Shield className="w-4 h-4 text-blue-400" />
                        <span>Admin</span>
                      </div>
                    </SelectItem>
                    <SelectItem
                      value="member"
                      className="text-white hover:bg-gray-700"
                    >
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-green-400" />
                        <span>Member</span>
                      </div>
                    </SelectItem>
                    <SelectItem
                      value="viewer"
                      className="text-white hover:bg-gray-700"
                    >
                      <div className="flex items-center space-x-2">
                        <Eye className="w-4 h-4 text-gray-400" />
                        <span>Viewer</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <div
                  className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-md text-sm font-medium border ${getRoleBadgeClass(
                    member.role
                  )}`}
                >
                  {getRoleIcon(member.role)}
                  <span>
                    {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                  </span>
                </div>
              )}

              {/* Actions Menu */}
              {canModify && !isUpdating && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-white hover:bg-gray-700"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="bg-gray-800 border-gray-700"
                  >
                    <DropdownMenuLabel className="text-gray-400">
                      Member Actions
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-gray-700" />
                    <DropdownMenuItem
                      onClick={() => handleRemoveMember(member.id)}
                      className="text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove Member
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {isUpdating && (
                <div className="w-8 h-8 flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
          </div>
        );
      })}

      {members.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No members in this workspace yet.</p>
        </div>
      )}
    </div>
  );
}
