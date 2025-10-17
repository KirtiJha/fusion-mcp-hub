"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { Workspace, WorkspaceMember } from "@/types/workspace";

interface WorkspaceContextType {
  // Current workspace
  currentWorkspace: Workspace | null;
  setCurrentWorkspace: (workspace: Workspace | null) => void;

  // All workspaces
  workspaces: Workspace[];
  setWorkspaces: (workspaces: Workspace[]) => void;

  // Members of current workspace
  members: WorkspaceMember[];
  setMembers: (members: WorkspaceMember[]) => void;

  // Loading states
  loading: boolean;
  membersLoading: boolean;

  // Helpers
  refreshWorkspaces: () => Promise<void>;
  refreshMembers: () => Promise<void>;
  switchWorkspace: (workspaceId: string | null) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(
  undefined
);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace | null>(
    null
  );
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(false);

  // Fetch all workspaces for current user
  const refreshWorkspaces = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/workspaces");
      if (response.ok) {
        const data = await response.json();
        console.log("📦 Workspaces API response:", data);

        // API returns array directly, not wrapped in { workspaces: [...] }
        const fetchedWorkspaces = Array.isArray(data) ? data : [];
        console.log("✅ Parsed workspaces:", fetchedWorkspaces);
        setWorkspaces(fetchedWorkspaces);

        // If no current workspace is set, try to restore from localStorage
        if (!currentWorkspace) {
          const savedWorkspaceId = localStorage.getItem("currentWorkspaceId");
          if (savedWorkspaceId && fetchedWorkspaces.length > 0) {
            const workspace = fetchedWorkspaces.find(
              (w: Workspace) => w.id === savedWorkspaceId
            );
            if (workspace) {
              console.log("🔄 Restoring saved workspace:", workspace.name);
              setCurrentWorkspace(workspace);
            }
          }
        }
      } else {
        console.error("Failed to fetch workspaces:", response.status);
        setWorkspaces([]); // Ensure we always have an array
      }
    } catch (error) {
      console.error("Failed to fetch workspaces:", error);
      setWorkspaces([]); // Ensure we always have an array
    } finally {
      setLoading(false);
    }
  }, [currentWorkspace]);

  // Fetch members of current workspace
  const refreshMembers = useCallback(async () => {
    if (!currentWorkspace) return;

    setMembersLoading(true);
    try {
      const response = await fetch(
        `/api/workspaces/${currentWorkspace.id}/members`
      );
      if (response.ok) {
        const data = await response.json();
        // API returns array directly
        setMembers(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Failed to fetch members:", error);
    } finally {
      setMembersLoading(false);
    }
  }, [currentWorkspace]);

  // Load workspaces on mount
  useEffect(() => {
    refreshWorkspaces();
  }, [refreshWorkspaces]);

  // Load members when workspace changes
  useEffect(() => {
    if (currentWorkspace) {
      refreshMembers();
    } else {
      setMembers([]);
    }
  }, [currentWorkspace, refreshMembers]);

  // Switch to a different workspace
  const switchWorkspace = useCallback(
    (workspaceId: string | null) => {
      console.log("🔄 Switching workspace to:", workspaceId);
      console.log("📋 Available workspaces:", workspaces);

      if (workspaceId === null) {
        console.log("✅ Switching to Personal Workspace");
        setCurrentWorkspace(null);
        localStorage.removeItem("currentWorkspaceId");
        return;
      }

      // Safety check: ensure workspaces array exists
      if (!workspaces || workspaces.length === 0) {
        console.warn("⚠️ Workspaces not loaded yet");
        return;
      }

      const workspace = workspaces.find((w) => w.id === workspaceId);
      console.log("🔍 Found workspace:", workspace);

      if (workspace) {
        console.log("✅ Switching to workspace:", workspace.name);
        setCurrentWorkspace(workspace);
        localStorage.setItem("currentWorkspaceId", workspaceId);
      } else {
        console.warn("❌ Workspace not found:", workspaceId);
      }
    },
    [workspaces]
  );

  const value: WorkspaceContextType = {
    currentWorkspace,
    setCurrentWorkspace,
    workspaces,
    setWorkspaces,
    members,
    setMembers,
    loading,
    membersLoading,
    refreshWorkspaces,
    refreshMembers,
    switchWorkspace,
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspaceContext() {
  const context = useContext(WorkspaceContext);
  if (context === undefined) {
    throw new Error(
      "useWorkspaceContext must be used within a WorkspaceProvider"
    );
  }
  return context;
}
