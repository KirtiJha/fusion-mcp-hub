import {
  getWorkspacesCollection,
  getWorkspaceMembersCollection,
  getWorkspaceInvitationsCollection,
  getWorkspaceActivitiesCollection,
  getWorkspaceCommentsCollection,
  getWorkspaceChangesCollection,
} from "@/lib/db/mongodb";
import {
  Workspace,
  WorkspaceMember,
  WorkspaceInvitation,
  WorkspaceActivity,
  WorkspaceComment,
  WorkspaceChange,
  WorkspaceRole,
  WorkspacePermissions,
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  InviteMemberRequest,
} from "@/types/workspace";
import { randomBytes } from "crypto";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Workspace Service
 * Handles all workspace-related operations including:
 * - Workspace CRUD
 * - Member management
 * - Permissions
 * - Activity tracking
 * - Comments
 * - Change history
 */

export class WorkspaceService {
  /**
   * Create a new workspace
   */
  static async createWorkspace(
    data: CreateWorkspaceRequest,
    userId: string,
    userName: string,
    userEmail: string
  ): Promise<Workspace> {
    const collection = await getWorkspacesCollection();
    const membersCollection = await getWorkspaceMembersCollection();

    const workspaceId = `ws_${Date.now()}_${randomBytes(8).toString("hex")}`;
    const now = new Date();

    const workspace: Workspace = {
      id: workspaceId,
      name: data.name,
      description: data.description,
      icon: data.icon,
      color: data.color || "blue",
      ownerId: userId,
      ownerName: userName,
      ownerEmail: userEmail,
      isPersonal: data.isPersonal || false,
      createdAt: now,
      updatedAt: now,
      memberCount: 1,
    };

    await collection.insertOne(workspace as never);

    // Add owner as member
    const member: WorkspaceMember = {
      id: `member_${Date.now()}_${randomBytes(8).toString("hex")}`,
      workspaceId: workspaceId,
      userId,
      userName,
      userEmail,
      role: "owner",
      joinedAt: now,
      lastActiveAt: now,
      status: "active",
    };

    await membersCollection.insertOne(member as never);

    // Log activity
    await this.logActivity({
      workspaceId,
      userId,
      userName,
      action: "created",
      targetType: "workspace",
      targetId: workspaceId,
      targetName: data.name,
      details: { isPersonal: data.isPersonal },
    });

    return workspace;
  }

  /**
   * Get workspace by ID with permission check
   */
  static async getWorkspace(
    workspaceId: string,
    userId: string
  ): Promise<Workspace | null> {
    const collection = await getWorkspacesCollection();

    // Check if user is a member
    const isMember = await this.isWorkspaceMember(workspaceId, userId);
    if (!isMember) {
      return null;
    }

    const workspace = await collection.findOne({ id: workspaceId });
    if (!workspace) {
      return null;
    }

    // Get member count
    const membersCollection = await getWorkspaceMembersCollection();
    const memberCount = await membersCollection.countDocuments({
      workspaceId,
      status: "active",
    });

    return {
      ...workspace,
      memberCount,
    } as unknown as Workspace;
  }

  /**
   * List all workspaces for a user
   */
  static async listUserWorkspaces(
    userIdOrEmail: string,
    options?: { isEmail?: boolean }
  ): Promise<Workspace[]> {
    const membersCollection = await getWorkspaceMembersCollection();
    const workspacesCollection = await getWorkspacesCollection();

    // Try to find memberships by userId first (default)
    let query: Record<string, unknown> = {
      userId: userIdOrEmail,
      status: "active",
    };

    // If caller indicates this value is an email, search by userEmail
    if (options?.isEmail) {
      query = { userEmail: userIdOrEmail, status: "active" };
    }

    let memberships = await membersCollection.find(query).toArray();

    // If no memberships found and we searched by id, try fallback to email match
    if (memberships.length === 0 && !options?.isEmail) {
      memberships = await membersCollection
        .find({ userEmail: userIdOrEmail, status: "active" })
        .toArray();

      // If found by email but not by userId, update all memberships with the real userId
      // This happens when a member was added before they registered
      if (memberships.length > 0) {
        await membersCollection.updateMany(
          { userEmail: userIdOrEmail, status: "active" },
          {
            $set: {
              userId: userIdOrEmail,
              lastActiveAt: new Date(),
            },
          }
        );
      }
    }

    const workspaceIds = memberships.map((m) => m.workspaceId);

    if (workspaceIds.length === 0) {
      return [];
    }

    const workspaces = await workspacesCollection
      .find({
        id: { $in: workspaceIds },
      })
      .sort({ updatedAt: -1 })
      .toArray();

    // Add member counts
    const workspacesWithCounts = await Promise.all(
      workspaces.map(async (ws) => {
        const memberCount = await membersCollection.countDocuments({
          workspaceId: ws.id,
          status: "active",
        });
        return {
          ...ws,
          memberCount,
        } as unknown as Workspace;
      })
    );

    return workspacesWithCounts;
  }

  /**
   * Update workspace
   */
  static async updateWorkspace(
    workspaceId: string,
    userId: string,
    data: UpdateWorkspaceRequest
  ): Promise<Workspace | null> {
    // Check permissions
    const permissions = await this.getUserPermissions(workspaceId, userId);
    if (!permissions.canChangeSettings) {
      throw new Error("You don't have permission to update this workspace");
    }

    const collection = await getWorkspacesCollection();
    const now = new Date();

    const updateData: Partial<Workspace> = {
      ...data,
      updatedAt: now,
    };

    const result = await collection.findOneAndUpdate(
      { id: workspaceId },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (result) {
      // Log activity
      const member = await this.getWorkspaceMember(workspaceId, userId);
      if (member) {
        await this.logActivity({
          workspaceId,
          userId,
          userName: member.userName,
          action: "updated",
          targetType: "workspace",
          targetId: workspaceId,
          targetName: result.name,
          details: data as Record<string, unknown>,
        });
      }
    }

    return result as unknown as Workspace | null;
  }

  /**
   * Delete workspace (only owner can delete)
   */
  static async deleteWorkspace(
    workspaceId: string,
    userId: string
  ): Promise<boolean> {
    const workspace = await this.getWorkspace(workspaceId, userId);
    if (!workspace) {
      return false;
    }

    if (workspace.ownerId !== userId) {
      throw new Error("Only the workspace owner can delete it");
    }

    const collection = await getWorkspacesCollection();
    const membersCollection = await getWorkspaceMembersCollection();
    const activitiesCollection = await getWorkspaceActivitiesCollection();
    const commentsCollection = await getWorkspaceCommentsCollection();
    const changesCollection = await getWorkspaceChangesCollection();

    // Delete all related data
    await Promise.all([
      collection.deleteOne({ id: workspaceId }),
      membersCollection.deleteMany({ workspaceId }),
      activitiesCollection.deleteMany({ workspaceId }),
      commentsCollection.deleteMany({ workspaceId }),
      changesCollection.deleteMany({ workspaceId }),
    ]);

    return true;
  }

  /**
   * Invite member to workspace (legacy - creates invitation)
   */
  static async inviteMember(
    workspaceId: string,
    userId: string,
    data: InviteMemberRequest
  ): Promise<WorkspaceInvitation> {
    // Check permissions
    const permissions = await this.getUserPermissions(workspaceId, userId);
    if (!permissions.canInvite) {
      throw new Error("You don't have permission to invite members");
    }

    const workspace = await this.getWorkspace(workspaceId, userId);
    if (!workspace) {
      throw new Error("Workspace not found");
    }

    if (workspace.isPersonal) {
      throw new Error("Cannot add members to personal workspace");
    }

    const member = await this.getWorkspaceMember(workspaceId, userId);
    if (!member) {
      throw new Error("Member not found");
    }

    // Check if user already exists
    const membersCollection = await getWorkspaceMembersCollection();
    const existingMember = await membersCollection.findOne({
      workspaceId,
      userEmail: data.email.toLowerCase(),
      status: "active",
    });

    if (existingMember) {
      throw new Error("User is already a member of this workspace");
    }

    // Create invitation
    const invitationsCollection = await getWorkspaceInvitationsCollection();
    const token = randomBytes(32).toString("hex");
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const invitation: WorkspaceInvitation = {
      id: `inv_${Date.now()}_${randomBytes(8).toString("hex")}`,
      workspaceId,
      workspaceName: workspace.name,
      invitedEmail: data.email.toLowerCase(),
      invitedBy: userId,
      invitedByName: member.userName,
      role: data.role,
      token,
      status: "pending",
      createdAt: now,
      expiresAt,
    };

    await invitationsCollection.insertOne(invitation as any);

    // Log activity
    await this.logActivity({
      workspaceId,
      userId,
      userName: member.userName,
      action: "member_added",
      targetType: "member",
      targetName: data.email,
      details: { role: data.role, status: "invited" },
    });

    return invitation;
  }

  /**
   * Add member directly to workspace (no invitation required)
   */
  static async addMemberDirectly(
    workspaceId: string,
    invitedBy: string,
    data: InviteMemberRequest
  ): Promise<WorkspaceMember> {
    // Check permissions
    const permissions = await this.getUserPermissions(workspaceId, invitedBy);
    if (!permissions.canInvite) {
      throw new Error("You don't have permission to add members");
    }

    const workspace = await this.getWorkspace(workspaceId, invitedBy);
    if (!workspace) {
      throw new Error("Workspace not found");
    }

    if (workspace.isPersonal) {
      throw new Error("Cannot add members to personal workspace");
    }

    const inviter = await this.getWorkspaceMember(workspaceId, invitedBy);
    if (!inviter) {
      throw new Error("Inviter not found");
    }

    // Check if user already exists
    const membersCollection = await getWorkspaceMembersCollection();
    const existingMember = await membersCollection.findOne({
      workspaceId,
      userEmail: data.email.toLowerCase(),
      status: "active",
    });

    if (existingMember) {
      throw new Error("User is already a member of this workspace");
    }

    // Create member directly
    const now = new Date();
    const newMember: WorkspaceMember = {
      id: `member_${Date.now()}_${randomBytes(8).toString("hex")}`,
      workspaceId,
      userId: `user_${Date.now()}_${randomBytes(8).toString("hex")}`, // Temporary user ID until they sign up
      userName: data.email.split("@")[0], // Use email prefix as username
      userEmail: data.email.toLowerCase(),
      role: data.role,
      joinedAt: now,
      lastActiveAt: now,
      invitedBy: invitedBy,
      status: "active",
    };

    await membersCollection.insertOne(newMember as any);

    // Update workspace member count
    const workspacesCollection = await getWorkspacesCollection();
    await workspacesCollection.updateOne(
      { id: workspaceId },
      { $inc: { memberCount: 1 } }
    );

    // Log activity
    await this.logActivity({
      workspaceId,
      userId: invitedBy,
      userName: inviter.userName,
      action: "member_added",
      targetType: "member",
      targetId: newMember.id,
      targetName: data.email,
      details: { role: data.role, addedDirectly: true },
    });

    return newMember;
  }

  /**
   * Accept workspace invitation
   */
  static async acceptInvitation(
    token: string,
    userId: string,
    userName: string,
    userEmail: string
  ): Promise<WorkspaceMember> {
    const invitationsCollection = await getWorkspaceInvitationsCollection();
    const membersCollection = await getWorkspaceMembersCollection();

    const invitation = await invitationsCollection.findOne({
      token,
      status: "pending",
    });

    if (!invitation) {
      throw new Error("Invalid or expired invitation");
    }

    if (invitation.invitedEmail.toLowerCase() !== userEmail.toLowerCase()) {
      throw new Error("This invitation is for a different email address");
    }

    if (new Date() > invitation.expiresAt) {
      throw new Error("This invitation has expired");
    }

    // Check if user is already a member
    const existingMember = await membersCollection.findOne({
      workspaceId: invitation.workspaceId,
      userId,
      status: "active",
    });

    if (existingMember) {
      throw new Error("You are already a member of this workspace");
    }

    // Add member
    const now = new Date();
    const member: WorkspaceMember = {
      id: `member_${Date.now()}_${randomBytes(8).toString("hex")}`,
      workspaceId: invitation.workspaceId,
      userId,
      userName,
      userEmail,
      role: invitation.role,
      joinedAt: now,
      lastActiveAt: now,
      invitedBy: invitation.invitedBy,
      status: "active",
    };

    await membersCollection.insertOne(member as any);

    // Update invitation status
    await invitationsCollection.updateOne(
      { id: invitation.id },
      { $set: { status: "accepted" } }
    );

    // Update workspace member count
    const workspacesCollection = await getWorkspacesCollection();
    await workspacesCollection.updateOne(
      { id: invitation.workspaceId },
      { $inc: { memberCount: 1 } }
    );

    // Log activity
    await this.logActivity({
      workspaceId: invitation.workspaceId,
      userId,
      userName,
      action: "member_added",
      targetType: "member",
      targetId: member.id,
      targetName: userName,
      details: { role: member.role, invitedBy: invitation.invitedByName },
    });

    return member;
  }

  /**
   * Get workspace members
   */
  static async getWorkspaceMembers(
    workspaceId: string,
    userId: string
  ): Promise<WorkspaceMember[]> {
    // Check if user is a member
    const isMember = await this.isWorkspaceMember(workspaceId, userId);
    if (!isMember) {
      throw new Error("You don't have access to this workspace");
    }

    const collection = await getWorkspaceMembersCollection();
    const members = await collection
      .find({
        workspaceId,
        status: "active",
      })
      .sort({ joinedAt: 1 })
      .toArray();

    return members as unknown as WorkspaceMember[];
  }

  /**
   * Update member role
   */
  static async updateMemberRole(
    workspaceId: string,
    memberId: string,
    newRole: WorkspaceRole,
    userId: string
  ): Promise<WorkspaceMember | null> {
    // Check permissions
    const permissions = await this.getUserPermissions(workspaceId, userId);
    if (!permissions.canManageMembers) {
      throw new Error("You don't have permission to manage members");
    }

    const collection = await getWorkspaceMembersCollection();

    // Can't change owner role
    const targetMember = await collection.findOne({ id: memberId });
    if (!targetMember) {
      throw new Error("Member not found");
    }

    if (targetMember.role === "owner") {
      throw new Error("Cannot change owner role");
    }

    const result = await collection.findOneAndUpdate(
      { id: memberId, workspaceId },
      { $set: { role: newRole } },
      { returnDocument: "after" }
    );

    if (result) {
      // Log activity
      const actor = await this.getWorkspaceMember(workspaceId, userId);
      if (actor) {
        await this.logActivity({
          workspaceId,
          userId,
          userName: actor.userName,
          action: "role_changed",
          targetType: "member",
          targetId: memberId,
          targetName: result.userName,
          details: { oldRole: targetMember.role, newRole },
        });
      }
    }

    return result as unknown as WorkspaceMember | null;
  }

  /**
   * Remove member from workspace
   */
  static async removeMember(
    workspaceId: string,
    memberId: string,
    userId: string
  ): Promise<boolean> {
    // Check permissions
    const permissions = await this.getUserPermissions(workspaceId, userId);
    if (!permissions.canManageMembers) {
      throw new Error("You don't have permission to remove members");
    }

    const collection = await getWorkspaceMembersCollection();

    // Can't remove owner
    const targetMember = await collection.findOne({ id: memberId });
    if (!targetMember) {
      return false;
    }

    if (targetMember.role === "owner") {
      throw new Error("Cannot remove workspace owner");
    }

    const result = await collection.updateOne(
      { id: memberId, workspaceId },
      { $set: { status: "removed" } }
    );

    if (result.modifiedCount > 0) {
      // Update workspace member count
      const workspacesCollection = await getWorkspacesCollection();
      await workspacesCollection.updateOne(
        { id: workspaceId },
        { $inc: { memberCount: -1 } }
      );

      // Log activity
      const actor = await this.getWorkspaceMember(workspaceId, userId);
      if (actor) {
        await this.logActivity({
          workspaceId,
          userId,
          userName: actor.userName,
          action: "member_removed",
          targetType: "member",
          targetId: memberId,
          targetName: targetMember.userName,
          details: { removedRole: targetMember.role },
        });
      }

      return true;
    }

    return false;
  }

  /**
   * Leave workspace
   */
  static async leaveWorkspace(
    workspaceId: string,
    userId: string
  ): Promise<boolean> {
    const collection = await getWorkspaceMembersCollection();

    const member = await collection.findOne({
      workspaceId,
      userId,
      status: "active",
    });

    if (!member) {
      return false;
    }

    if (member.role === "owner") {
      throw new Error(
        "Workspace owner cannot leave. Please transfer ownership or delete the workspace."
      );
    }

    const result = await collection.updateOne(
      { id: member.id },
      { $set: { status: "removed" } }
    );

    if (result.modifiedCount > 0) {
      // Update workspace member count
      const workspacesCollection = await getWorkspacesCollection();
      await workspacesCollection.updateOne(
        { id: workspaceId },
        { $inc: { memberCount: -1 } }
      );

      // Log activity
      await this.logActivity({
        workspaceId,
        userId,
        userName: member.userName,
        action: "member_removed",
        targetType: "member",
        targetId: member.id,
        targetName: member.userName,
        details: { leftVoluntarily: true },
      });

      return true;
    }

    return false;
  }

  /**
   * Check if user is a workspace member
   * Supports lookup by userId or email
   */
  static async isWorkspaceMember(
    workspaceId: string,
    userIdOrEmail: string
  ): Promise<boolean> {
    const collection = await getWorkspaceMembersCollection();

    // Try userId first
    let member = await collection.findOne({
      workspaceId,
      userId: userIdOrEmail,
      status: "active",
    });

    // Fallback to email lookup
    if (!member) {
      member = await collection.findOne({
        workspaceId,
        userEmail: userIdOrEmail,
        status: "active",
      });
    }

    return member !== null;
  }

  /**
   * Get workspace member
   * Supports lookup by userId or email
   */
  static async getWorkspaceMember(
    workspaceId: string,
    userIdOrEmail: string
  ): Promise<WorkspaceMember | null> {
    const collection = await getWorkspaceMembersCollection();

    // Try userId first
    let member = await collection.findOne({
      workspaceId,
      userId: userIdOrEmail,
      status: "active",
    });

    // Fallback to email lookup
    if (!member) {
      member = await collection.findOne({
        workspaceId,
        userEmail: userIdOrEmail,
        status: "active",
      });
    }

    return member as unknown as WorkspaceMember | null;
  }

  /**
   * Update member's userId when they log in (for members added before registration)
   */
  static async updateMemberUserId(
    workspaceId: string,
    email: string,
    newUserId: string,
    userName?: string
  ): Promise<boolean> {
    const collection = await getWorkspaceMembersCollection();

    const updateData: any = {
      userId: newUserId,
      lastActiveAt: new Date(),
    };

    // Update username if provided
    if (userName) {
      updateData.userName = userName;
    }

    const result = await collection.updateOne(
      {
        workspaceId,
        userEmail: email.toLowerCase(),
        status: "active",
      },
      {
        $set: updateData,
      }
    );

    return result.modifiedCount > 0;
  }

  /**
   * Get user permissions in workspace
   */
  static async getUserPermissions(
    workspaceId: string,
    userId: string
  ): Promise<WorkspacePermissions> {
    const member = await this.getWorkspaceMember(workspaceId, userId);

    if (!member) {
      return {
        canEdit: false,
        canDelete: false,
        canInvite: false,
        canManageMembers: false,
        canChangeSettings: false,
        canViewActivity: false,
        canComment: false,
      };
    }

    const role = member.role;

    return {
      canEdit: ["owner", "admin", "member"].includes(role),
      canDelete: role === "owner",
      canInvite: ["owner", "admin"].includes(role),
      canManageMembers: ["owner", "admin"].includes(role),
      canChangeSettings: ["owner", "admin"].includes(role),
      canViewActivity: true,
      canComment: ["owner", "admin", "member"].includes(role),
    };
  }

  /**
   * Log workspace activity
   */
  static async logActivity(
    activity: Omit<WorkspaceActivity, "id" | "timestamp">
  ): Promise<void> {
    const collection = await getWorkspaceActivitiesCollection();

    const activityRecord: WorkspaceActivity = {
      id: `activity_${Date.now()}_${randomBytes(8).toString("hex")}`,
      ...activity,
      timestamp: new Date(),
    };

    await collection.insertOne(activityRecord as any);
  }

  /**
   * Get workspace activity feed
   */
  static async getWorkspaceActivity(
    workspaceId: string,
    userId: string,
    limit = 50
  ): Promise<WorkspaceActivity[]> {
    // Check if user is a member
    const permissions = await this.getUserPermissions(workspaceId, userId);
    if (!permissions.canViewActivity) {
      throw new Error("You don't have permission to view activity");
    }

    const collection = await getWorkspaceActivitiesCollection();
    const activities = await collection
      .find({ workspaceId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();

    return activities as unknown as WorkspaceActivity[];
  }

  /**
   * Add comment
   */
  static async addComment(
    workspaceId: string,
    userId: string,
    content: string,
    options?: {
      profileId?: string;
      serverId?: string;
      parentCommentId?: string;
      mentions?: string[];
    }
  ): Promise<WorkspaceComment> {
    // Check permissions
    const permissions = await this.getUserPermissions(workspaceId, userId);
    if (!permissions.canComment) {
      throw new Error("You don't have permission to comment");
    }

    const member = await this.getWorkspaceMember(workspaceId, userId);
    if (!member) {
      throw new Error("Member not found");
    }

    const collection = await getWorkspaceCommentsCollection();
    const now = new Date();

    const comment: WorkspaceComment = {
      id: `comment_${Date.now()}_${randomBytes(8).toString("hex")}`,
      workspaceId,
      profileId: options?.profileId,
      serverId: options?.serverId,
      userId,
      userName: member.userName,
      userEmail: member.userEmail,
      content,
      parentCommentId: options?.parentCommentId,
      mentions: options?.mentions,
      resolved: false,
      createdAt: now,
      updatedAt: now,
    };

    await collection.insertOne(comment as any);

    // Log activity
    await this.logActivity({
      workspaceId,
      userId,
      userName: member.userName,
      action: "comment_added",
      targetType: "comment",
      targetId: comment.id,
      details: {
        profileId: options?.profileId,
        serverId: options?.serverId,
      },
    });

    return comment;
  }

  /**
   * Get comments
   */
  static async getComments(
    workspaceId: string,
    userId: string,
    options?: {
      profileId?: string;
      serverId?: string;
      parentCommentId?: string;
    }
  ): Promise<WorkspaceComment[]> {
    // Check if user is a member
    const isMember = await this.isWorkspaceMember(workspaceId, userId);
    if (!isMember) {
      throw new Error("You don't have access to this workspace");
    }

    const collection = await getWorkspaceCommentsCollection();

    const query: Record<string, unknown> = { workspaceId };
    if (options?.profileId) query.profileId = options.profileId;
    if (options?.serverId) query.serverId = options.serverId;
    if (options?.parentCommentId !== undefined) {
      query.parentCommentId = options.parentCommentId || null;
    }

    const comments = await collection
      .find(query)
      .sort({ createdAt: 1 })
      .toArray();

    return comments as unknown as WorkspaceComment[];
  }

  /**
   * Resolve comment
   */
  static async resolveComment(
    workspaceId: string,
    commentId: string,
    userId: string
  ): Promise<boolean> {
    const permissions = await this.getUserPermissions(workspaceId, userId);
    if (!permissions.canComment) {
      throw new Error("You don't have permission to resolve comments");
    }

    const collection = await getWorkspaceCommentsCollection();
    const result = await collection.updateOne(
      { id: commentId, workspaceId },
      { $set: { resolved: true, updatedAt: new Date() } }
    );

    return result.modifiedCount > 0;
  }

  /**
   * Track change for history
   */
  static async trackChange(
    change: Omit<WorkspaceChange, "id" | "timestamp">
  ): Promise<void> {
    const collection = await getWorkspaceChangesCollection();

    const changeRecord: WorkspaceChange = {
      id: `change_${Date.now()}_${randomBytes(8).toString("hex")}`,
      ...change,
      timestamp: new Date(),
    };

    await collection.insertOne(changeRecord as any);
  }

  /**
   * Get change history
   */
  static async getChangeHistory(
    workspaceId: string,
    userId: string,
    profileId?: string,
    limit = 100
  ): Promise<WorkspaceChange[]> {
    // Check if user is a member
    const isMember = await this.isWorkspaceMember(workspaceId, userId);
    if (!isMember) {
      throw new Error("You don't have access to this workspace");
    }

    const collection = await getWorkspaceChangesCollection();

    const query: Record<string, unknown> = { workspaceId };
    if (profileId) query.profileId = profileId;

    const changes = await collection
      .find(query)
      .sort({ timestamp: -1 })
      .limit(limit)
      .toArray();

    return changes as unknown as WorkspaceChange[];
  }
}
