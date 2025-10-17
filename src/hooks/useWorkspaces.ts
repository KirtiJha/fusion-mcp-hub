import { useState, useEffect, useCallback } from "react";
import {
  Workspace,
  WorkspaceMember,
  WorkspaceActivity,
  WorkspaceComment,
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  InviteMemberRequest,
  WorkspaceRole,
} from "@/types/workspace";

export function useWorkspaces() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspaces = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/workspaces");

      if (!response.ok) {
        throw new Error("Failed to fetch workspaces");
      }

      const data = await response.json();
      setWorkspaces(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch workspaces"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const createWorkspace = useCallback(
    async (data: CreateWorkspaceRequest): Promise<Workspace | null> => {
      try {
        const response = await fetch("/api/workspaces", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to create workspace");
        }

        const workspace = await response.json();
        setWorkspaces((prev) => [workspace, ...prev]);
        return workspace;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to create workspace"
        );
        return null;
      }
    },
    []
  );

  const updateWorkspace = useCallback(
    async (id: string, data: UpdateWorkspaceRequest): Promise<boolean> => {
      try {
        const response = await fetch(`/api/workspaces/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to update workspace");
        }

        const updated = await response.json();
        setWorkspaces((prev) =>
          prev.map((ws) => (ws.id === id ? updated : ws))
        );
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update workspace"
        );
        return false;
      }
    },
    []
  );

  const deleteWorkspace = useCallback(async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/workspaces/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete workspace");
      }

      setWorkspaces((prev) => prev.filter((ws) => ws.id !== id));
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete workspace"
      );
      return false;
    }
  }, []);

  return {
    workspaces,
    loading,
    error,
    refreshWorkspaces: fetchWorkspaces,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
  };
}

export function useWorkspace(workspaceId: string | null) {
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [activities, setActivities] = useState<WorkspaceActivity[]>([]);
  const [comments, setComments] = useState<WorkspaceComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkspace = useCallback(async () => {
    if (!workspaceId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/workspaces/${workspaceId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch workspace");
      }

      const data = await response.json();
      setWorkspace(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch workspace"
      );
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  const fetchMembers = useCallback(async () => {
    if (!workspaceId) return;

    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/members`);

      if (response.ok) {
        const data = await response.json();
        setMembers(data);
      }
    } catch (err) {
      console.error("Failed to fetch members:", err);
    }
  }, [workspaceId]);

  const fetchActivity = useCallback(
    async (limit = 50) => {
      if (!workspaceId) return;

      try {
        const response = await fetch(
          `/api/workspaces/${workspaceId}/activity?limit=${limit}`
        );

        if (response.ok) {
          const data = await response.json();
          setActivities(data);
        }
      } catch (err) {
        console.error("Failed to fetch activity:", err);
      }
    },
    [workspaceId]
  );

  const fetchComments = useCallback(
    async (options?: { profileId?: string; serverId?: string }) => {
      if (!workspaceId) return;

      try {
        const params = new URLSearchParams();
        if (options?.profileId) params.append("profileId", options.profileId);
        if (options?.serverId) params.append("serverId", options.serverId);

        const response = await fetch(
          `/api/workspaces/${workspaceId}/comments?${params.toString()}`
        );

        if (response.ok) {
          const data = await response.json();
          setComments(data);
        }
      } catch (err) {
        console.error("Failed to fetch comments:", err);
      }
    },
    [workspaceId]
  );

  useEffect(() => {
    fetchWorkspace();
    fetchMembers();
    fetchActivity();
  }, [fetchWorkspace, fetchMembers, fetchActivity]);

  const inviteMember = useCallback(
    async (data: InviteMemberRequest): Promise<boolean> => {
      if (!workspaceId) return false;

      try {
        const response = await fetch(`/api/workspaces/${workspaceId}/members`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to invite member");
        }

        await fetchMembers();
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to invite member"
        );
        return false;
      }
    },
    [workspaceId, fetchMembers]
  );

  const updateMemberRole = useCallback(
    async (memberId: string, role: WorkspaceRole): Promise<boolean> => {
      if (!workspaceId) return false;

      try {
        const response = await fetch(`/api/workspaces/${workspaceId}/members`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ memberId, role }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to update member role");
        }

        await fetchMembers();
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update member role"
        );
        return false;
      }
    },
    [workspaceId, fetchMembers]
  );

  const removeMember = useCallback(
    async (memberId: string): Promise<boolean> => {
      if (!workspaceId) return false;

      try {
        const response = await fetch(
          `/api/workspaces/${workspaceId}/members?memberId=${memberId}`,
          { method: "DELETE" }
        );

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to remove member");
        }

        await fetchMembers();
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to remove member"
        );
        return false;
      }
    },
    [workspaceId, fetchMembers]
  );

  const leaveWorkspace = useCallback(async (): Promise<boolean> => {
    if (!workspaceId) return false;

    try {
      const response = await fetch(`/api/workspaces/${workspaceId}/leave`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to leave workspace");
      }

      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to leave workspace"
      );
      return false;
    }
  }, [workspaceId]);

  const addComment = useCallback(
    async (
      content: string,
      options?: {
        profileId?: string;
        serverId?: string;
        parentCommentId?: string;
      }
    ): Promise<boolean> => {
      if (!workspaceId) return false;

      try {
        const response = await fetch(
          `/api/workspaces/${workspaceId}/comments`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content, ...options }),
          }
        );

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to add comment");
        }

        await fetchComments(options);
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add comment");
        return false;
      }
    },
    [workspaceId, fetchComments]
  );

  const resolveComment = useCallback(
    async (commentId: string): Promise<boolean> => {
      if (!workspaceId) return false;

      try {
        const response = await fetch(
          `/api/workspaces/${workspaceId}/comments?commentId=${commentId}`,
          { method: "PATCH" }
        );

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to resolve comment");
        }

        await fetchComments();
        return true;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to resolve comment"
        );
        return false;
      }
    },
    [workspaceId, fetchComments]
  );

  return {
    workspace,
    members,
    activities,
    comments,
    loading,
    error,
    refreshWorkspace: fetchWorkspace,
    refreshMembers: fetchMembers,
    refreshActivity: fetchActivity,
    refreshComments: fetchComments,
    inviteMember,
    updateMemberRole,
    removeMember,
    leaveWorkspace,
    addComment,
    resolveComment,
  };
}

export function useAcceptInvitation(token: string | null) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);

  const acceptInvitation = useCallback(async () => {
    if (!token) return false;

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/workspaces/invitations/${token}`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to accept invitation");
      }

      const member = await response.json();
      // Optionally fetch the workspace details
      const wsResponse = await fetch(`/api/workspaces/${member.workspaceId}`);
      if (wsResponse.ok) {
        const ws = await wsResponse.json();
        setWorkspace(ws);
      }

      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to accept invitation"
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, [token]);

  return {
    acceptInvitation,
    workspace,
    loading,
    error,
  };
}
