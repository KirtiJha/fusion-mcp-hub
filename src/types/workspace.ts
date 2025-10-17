// Workspace and Collaboration Types

export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";

export interface Workspace {
  _id?: string;
  id: string;
  name: string;
  description: string;
  icon?: string;
  color?: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  createdAt: Date;
  updatedAt: Date;
  memberCount?: number;
  isPersonal: boolean; // Personal workspaces can't add members
  // User-specific fields (populated from WorkspaceMember)
  userRole?: WorkspaceRole;
  // Computed stats (for display)
  projectCount?: number;
  serverCount?: number;
}

export interface WorkspaceMember {
  _id?: string;
  id: string;
  workspaceId: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: WorkspaceRole;
  joinedAt: Date;
  lastActiveAt?: Date;
  invitedBy?: string;
  status: "active" | "invited" | "removed";
}

export interface WorkspaceInvitation {
  _id?: string;
  id: string;
  workspaceId: string;
  workspaceName: string;
  invitedEmail: string;
  invitedBy: string;
  invitedByName: string;
  role: WorkspaceRole;
  token: string;
  status: "pending" | "accepted" | "rejected" | "expired";
  createdAt: Date;
  expiresAt: Date;
}

export interface WorkspaceActivity {
  _id?: string;
  id: string;
  workspaceId: string;
  userId: string;
  userName: string;
  action:
    | "created"
    | "updated"
    | "deleted"
    | "workspace_created"
    | "workspace_updated"
    | "member_added"
    | "member_invited"
    | "member_removed"
    | "member_left"
    | "role_changed"
    | "server_added"
    | "server_removed"
    | "server_created"
    | "server_updated"
    | "server_deleted"
    | "tool_added"
    | "tool_removed"
    | "comment_added"
    | "profile_created"
    | "profile_updated"
    | "project_created"
    | "project_updated"
    | "project_deleted";
  targetType?:
    | "workspace"
    | "member"
    | "server"
    | "tool"
    | "profile"
    | "comment"
    | "project";
  targetId?: string;
  targetName?: string;
  description?: string;
  details?: Record<string, unknown>;
  metadata?: Record<string, unknown>; // Additional structured data for the activity
  timestamp: Date;
}

export interface WorkspaceComment {
  _id?: string;
  id: string;
  workspaceId: string;
  profileId?: string; // Optional: comment on specific profile
  serverId?: string; // Optional: comment on specific server
  userId: string;
  userName: string;
  userEmail: string;
  content: string;
  parentCommentId?: string; // For threaded replies
  mentions?: string[]; // User IDs mentioned in comment
  resolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CollaborationSession {
  _id?: string;
  id: string;
  workspaceId: string;
  userId: string;
  userName: string;
  userEmail: string;
  sessionId: string;
  connectedAt: Date;
  lastHeartbeat: Date;
  currentPage?: string; // composition, custom-server, etc.
  cursor?: {
    x: number;
    y: number;
  };
}

export interface WorkspaceChange {
  _id?: string;
  id: string;
  workspaceId: string;
  profileId?: string;
  userId: string;
  userName: string;
  changeType:
    | "profile_created"
    | "profile_updated"
    | "profile_deleted"
    | "server_added"
    | "server_removed"
    | "tool_added"
    | "tool_removed"
    | "config_updated";
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  description: string;
  timestamp: Date;
  canRevert: boolean;
}

// UI Component Props Types
export interface WorkspaceMemberWithStatus extends WorkspaceMember {
  isOnline?: boolean;
  currentPage?: string;
}

export interface WorkspaceWithMembers extends Workspace {
  members: WorkspaceMemberWithStatus[];
  activeMembers?: number;
}

// Permission helper type
export interface WorkspacePermissions {
  canEdit: boolean;
  canDelete: boolean;
  canInvite: boolean;
  canManageMembers: boolean;
  canChangeSettings: boolean;
  canViewActivity: boolean;
  canComment: boolean;
}

// Request/Response types
export interface CreateWorkspaceRequest {
  name: string;
  description: string;
  icon?: string;
  color?: string;
  isPersonal?: boolean;
}

export interface UpdateWorkspaceRequest {
  name?: string;
  description?: string;
  icon?: string;
  color?: string;
}

export interface InviteMemberRequest {
  email: string;
  role: WorkspaceRole;
}

export interface UpdateMemberRoleRequest {
  memberId: string;
  role: WorkspaceRole;
}

export interface CreateCommentRequest {
  content: string;
  profileId?: string;
  serverId?: string;
  parentCommentId?: string;
  mentions?: string[];
}

// WebSocket message types for real-time collaboration
export interface CollaborationMessage {
  type:
    | "user_joined"
    | "user_left"
    | "cursor_move"
    | "change_made"
    | "comment_added"
    | "member_added"
    | "member_removed"
    | "heartbeat";
  workspaceId: string;
  userId: string;
  userName: string;
  timestamp: Date;
  data?: Record<string, unknown>;
}
