"use client";

import { WorkspaceActivity } from "@/types/workspace";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileText,
  Server,
  Settings,
  UserPlus,
  UserMinus,
  Shield,
  ActivityIcon,
} from "lucide-react";

interface ActivityFeedProps {
  activities: WorkspaceActivity[];
  maxHeight?: string;
}

// Helper to get activity icon
function getActivityIcon(action: string) {
  const iconClass = "w-4 h-4";

  switch (action) {
    case "workspace_created":
    case "workspace_updated":
      return <Settings className={`${iconClass} text-blue-400`} />;
    case "member_added":
    case "member_invited":
      return <UserPlus className={`${iconClass} text-green-400`} />;
    case "member_removed":
    case "member_left":
      return <UserMinus className={`${iconClass} text-red-400`} />;
    case "role_changed":
      return <Shield className={`${iconClass} text-purple-400`} />;
    case "project_created":
    case "project_updated":
    case "project_deleted":
      return <FileText className={`${iconClass} text-yellow-400`} />;
    case "server_created":
    case "server_updated":
    case "server_deleted":
      return <Server className={`${iconClass} text-cyan-400`} />;
    default:
      return <ActivityIcon className={`${iconClass} text-gray-400`} />;
  }
}

// Helper to format action text
function formatActionText(activity: WorkspaceActivity): string {
  const { action, metadata } = activity;

  switch (action) {
    case "workspace_created":
      return "created this workspace";
    case "workspace_updated":
      return `updated workspace ${
        metadata?.field ? `(${metadata.field})` : "settings"
      }`;
    case "member_added":
      return `added ${metadata?.targetUserName || "a member"}`;
    case "member_invited":
      return `invited ${metadata?.targetUserEmail || "a member"}`;
    case "member_removed":
      return `removed ${metadata?.targetUserName || "a member"}`;
    case "member_left":
      return "left the workspace";
    case "role_changed":
      return `changed ${metadata?.targetUserName || "a member"}'s role to ${
        metadata?.newRole || ""
      }`;
    case "project_created":
      return `created project "${metadata?.projectName || "Untitled"}"`;
    case "project_updated":
      return `updated project "${metadata?.projectName || "Untitled"}"`;
    case "project_deleted":
      return `deleted project "${metadata?.projectName || "Untitled"}"`;
    case "server_created":
      return `created server "${metadata?.serverName || "Untitled"}"`;
    case "server_updated":
      return `updated server "${metadata?.serverName || "Untitled"}"`;
    case "server_deleted":
      return `deleted server "${metadata?.serverName || "Untitled"}"`;
    default:
      return action.replace(/_/g, " ");
  }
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

export function ActivityFeed({
  activities,
  maxHeight = "500px",
}: ActivityFeedProps) {
  if (activities.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <ActivityIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>No activity yet in this workspace.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="pr-4" style={{ maxHeight }}>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start space-x-3 p-3 rounded-lg bg-gray-800/50 border border-gray-700 hover:border-gray-600 transition-colors"
          >
            {/* Activity Icon */}
            <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0 mt-0.5">
              {getActivityIcon(activity.action)}
            </div>

            {/* Activity Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  {/* User and Action */}
                  <p className="text-sm text-white">
                    <span className="font-semibold">{activity.userName}</span>{" "}
                    <span className="text-gray-400">
                      {formatActionText(activity)}
                    </span>
                  </p>

                  {/* Description if available */}
                  {!!activity.description && (
                    <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                      {String(activity.description)}
                    </p>
                  )}

                  {/* Metadata details */}
                  {activity.metadata &&
                    typeof activity.metadata === "object" &&
                    "oldValue" in activity.metadata &&
                    "newValue" in activity.metadata &&
                    activity.metadata.oldValue &&
                    activity.metadata.newValue && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="text-xs px-2 py-1 rounded bg-gray-700 text-gray-300">
                          {String(activity.metadata.oldValue)} →{" "}
                          {String(activity.metadata.newValue)}
                        </span>
                      </div>
                    )}
                </div>

                {/* Timestamp */}
                <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                  {getRelativeTime(activity.timestamp)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
