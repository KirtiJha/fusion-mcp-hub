"use client";

import { useState } from "react";
import { useWorkspaces } from "@/hooks/useWorkspaces";
import { Workspace } from "@/types/workspace";
import {
  WorkspaceCard,
  CreateWorkspaceDialog,
  InviteMemberDialog,
} from "@/components/workspace";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Users,
  Lock,
  Loader2,
} from "lucide-react";

type ViewMode = "grid" | "list";
type FilterType = "all" | "personal" | "team";

export default function WorkspacesPage() {
  const { workspaces, loading, refreshWorkspaces } = useWorkspaces();
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(
    null
  );

  // Filter and search workspaces
  const filteredWorkspaces = workspaces.filter((workspace) => {
    // Filter by type
    if (filterType === "personal" && !workspace.isPersonal) return false;
    if (filterType === "team" && workspace.isPersonal) return false;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        workspace.name.toLowerCase().includes(query) ||
        workspace.description.toLowerCase().includes(query)
      );
    }

    return true;
  });

  const handleWorkspaceCreated = () => {
    refreshWorkspaces();
    setShowCreateDialog(false);
  };

  const handleInviteClick = (workspace: Workspace) => {
    setSelectedWorkspace(workspace);
    setShowInviteDialog(true);
  };

  const handleInviteSent = () => {
    refreshWorkspaces();
  };

  const handleDeleteWorkspace = async (workspace: Workspace) => {
    if (
      !confirm(
        `Are you sure you want to delete "${workspace.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/workspaces/${workspace.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete workspace");
      }

      await refreshWorkspaces();
    } catch (error) {
      console.error("Failed to delete workspace:", error);
      alert("Failed to delete workspace. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />

      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">Workspaces</h1>
              <p className="text-slate-400 mt-1">
                Collaborate with your team on MCP workflows and servers
              </p>
            </div>
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Workspace
            </Button>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search workspaces..."
                className="pl-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Filter */}
          <Select
            value={filterType}
            onValueChange={(value) => setFilterType(value as FilterType)}
          >
            <SelectTrigger className="w-40 bg-slate-800 border-slate-700 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="all" className="text-white hover:bg-slate-700">
                All Workspaces
              </SelectItem>
              <SelectItem
                value="personal"
                className="text-white hover:bg-slate-700"
              >
                <div className="flex items-center space-x-2">
                  <Lock className="w-4 h-4" />
                  <span>Personal</span>
                </div>
              </SelectItem>
              <SelectItem
                value="team"
                className="text-white hover:bg-slate-700"
              >
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span>Team</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          {/* View Mode Toggle */}
          <div className="flex items-center space-x-1 bg-slate-800 rounded-lg p-1 border border-slate-700">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode("grid")}
              className={`${
                viewMode === "grid"
                  ? "bg-slate-700 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode("list")}
              className={`${
                viewMode === "list"
                  ? "bg-slate-700 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-slate-400">
            {loading ? (
              "Loading workspaces..."
            ) : (
              <>
                Showing {filteredWorkspaces.length} of {workspaces.length}{" "}
                workspaces
              </>
            )}
          </p>
        </div>

        {/* Workspaces Grid/List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : filteredWorkspaces.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="text-xl font-semibold text-white mb-2">
              {searchQuery || filterType !== "all"
                ? "No workspaces found"
                : "No workspaces yet"}
            </h3>
            <p className="text-gray-400 mb-6">
              {searchQuery || filterType !== "all"
                ? "Try adjusting your search or filters"
                : "Create your first workspace to get started"}
            </p>
            {!searchQuery && filterType === "all" && (
              <Button
                onClick={() => setShowCreateDialog(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Workspace
              </Button>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }
          >
            {filteredWorkspaces.map((workspace) => (
              <WorkspaceCard
                key={workspace.id}
                workspace={workspace}
                onInvite={handleInviteClick}
                onDelete={handleDeleteWorkspace}
              />
            ))}
          </div>
        )}
      </div>

      {/* Dialogs */}
      <CreateWorkspaceDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onWorkspaceCreated={handleWorkspaceCreated}
      />

      {selectedWorkspace && (
        <InviteMemberDialog
          open={showInviteDialog}
          onOpenChange={setShowInviteDialog}
          workspaceId={selectedWorkspace.id}
          workspaceName={selectedWorkspace.name}
          onInviteSent={handleInviteSent}
        />
      )}

      <Footer />
    </div>
  );
}
