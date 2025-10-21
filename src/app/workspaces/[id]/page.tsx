"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Users,
  Activity,
  Settings,
  MessageSquare,
  UserPlus,
  Shield,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";
import { MemberList } from "@/components/workspace/MemberList";
import { InviteMemberDialog } from "@/components/workspace/InviteMemberDialog";
import { ActivityFeed } from "@/components/workspace/ActivityFeed";
import { MemberListSkeleton } from "@/components/skeletons/MemberListSkeleton";
import {
  Workspace,
  WorkspaceMember,
  WorkspaceActivity,
} from "@/types/workspace";
import { toast } from "sonner";

export default function WorkspaceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const workspaceId = params.id as string;

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [activities, setActivities] = useState<WorkspaceActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(true);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch workspace details
  useEffect(() => {
    const fetchWorkspace = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/workspaces/${workspaceId}`);
        if (!response.ok) throw new Error("Failed to fetch workspace");
        const data = await response.json();
        console.log("📦 Workspace API response:", data);
        setWorkspace(data); // API returns workspace directly, not wrapped
      } catch (error) {
        console.error("Error fetching workspace:", error);
        toast.error("Failed to load workspace");
      } finally {
        setLoading(false);
      }
    };

    if (workspaceId) {
      fetchWorkspace();
    }
  }, [workspaceId]);

  // Fetch members
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setMembersLoading(true);
        const response = await fetch(`/api/workspaces/${workspaceId}/members`);
        if (!response.ok) throw new Error("Failed to fetch members");
        const data = await response.json();
        console.log("👥 Members API response:", data);
        setMembers(data || []); // API returns array directly
      } catch (error) {
        console.error("Error fetching members:", error);
      } finally {
        setMembersLoading(false);
      }
    };

    if (workspaceId) {
      fetchMembers();
    }
  }, [workspaceId]);

  // Fetch activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await fetch(`/api/workspaces/${workspaceId}/activity`);
        if (response.ok) {
          const data = await response.json();
          console.log("📊 Activity API response:", data);
          setActivities(data || []); // API returns array directly
        }
      } catch (error) {
        console.error("Error fetching activities:", error);
      }
    };

    if (workspaceId) {
      fetchActivities();
    }
  }, [workspaceId]);

  const handleInviteSent = () => {
    toast.success("Member(s) added successfully!");
    setShowInviteDialog(false);
    // Refresh members list
    const fetchMembers = async () => {
      try {
        const response = await fetch(`/api/workspaces/${workspaceId}/members`);
        if (!response.ok) throw new Error("Failed to fetch members");
        const data = await response.json();
        setMembers(data || []);
      } catch (error) {
        console.error("Error fetching members:", error);
      }
    };
    fetchMembers();
  };

  const handleMemberRemoved = (memberId: string) => {
    setMembers(members.filter((m) => m.id !== memberId));
    toast.success("Member removed successfully");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <Navigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            Workspace Not Found
          </h1>
          <Button onClick={() => router.push("/workspaces")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Workspaces
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  // Try to find current member by userId, email, or username (handle session mismatches)
  const currentMember = members.find(
    (m) =>
      m.userId === session?.user?.id ||
      m.userEmail === session?.user?.email ||
      m.userName === session?.user?.name
  );

  // Check if user is owner/admin via member role OR workspace ownerId/email
  const isWorkspaceOwner =
    workspace?.ownerId === session?.user?.id ||
    workspace?.ownerEmail === session?.user?.email;

  const isOwnerOrAdmin =
    isWorkspaceOwner ||
    currentMember?.role === "owner" ||
    currentMember?.role === "admin";

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push("/workspaces")}
            className="mb-4 text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Workspaces
          </Button>

          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              {workspace.icon && (
                <div className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl bg-blue-600">
                  {workspace.icon}
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-white">
                  {workspace.name}
                </h1>
                {workspace.description && (
                  <p className="text-slate-400 mt-1">{workspace.description}</p>
                )}
                <div className="flex items-center space-x-4 mt-2 text-sm text-slate-500">
                  <span className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {workspace.memberCount || 0} members
                  </span>
                  {currentMember && (
                    <span className="flex items-center">
                      <Shield className="w-4 h-4 mr-1" />
                      {currentMember.role.charAt(0).toUpperCase() +
                        currentMember.role.slice(1)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {isOwnerOrAdmin && !workspace.isPersonal && (
              <Button
                onClick={() => setShowInviteDialog(true)}
                disabled={membersLoading}
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Add Members
              </Button>
            )}
            {workspace.isPersonal && (
              <div className="text-sm text-slate-500 italic">
                Personal workspace - member invitations not available
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-slate-800/50 border-slate-700 mb-6">
            <TabsTrigger
              value="overview"
              className="flex items-center space-x-2"
            >
              <Users className="w-4 h-4" />
              <span>Members</span>
            </TabsTrigger>
            <TabsTrigger
              value="activity"
              className="flex items-center space-x-2"
            >
              <Activity className="w-4 h-4" />
              <span>Activity</span>
            </TabsTrigger>
            <TabsTrigger
              value="comments"
              className="flex items-center space-x-2"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Discussions</span>
            </TabsTrigger>
            {isOwnerOrAdmin && (
              <TabsTrigger
                value="settings"
                className="flex items-center space-x-2"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="overview">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white">Team Members</CardTitle>
                    <CardDescription className="text-slate-400">
                      Manage workspace members and their roles
                    </CardDescription>
                  </div>
                  {isOwnerOrAdmin && !workspace.isPersonal && (
                    <Button onClick={() => setShowInviteDialog(true)} size="sm">
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Member
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {workspace.isPersonal && (
                  <div className="mb-4 p-3 bg-blue-900/20 border border-blue-800 rounded-lg text-blue-300 text-sm">
                    ℹ️ This is a personal workspace. To collaborate with team
                    members, create a team workspace.
                  </div>
                )}
                {membersLoading ? (
                  <MemberListSkeleton count={5} />
                ) : (
                  <MemberList
                    members={members}
                    currentUserId={session?.user?.id || ""}
                    currentUserRole={currentMember?.role || "viewer"}
                    onRemoveMember={async (memberId) => {
                      handleMemberRemoved(memberId);
                    }}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">Activity Feed</CardTitle>
                <CardDescription className="text-slate-400">
                  Recent workspace activity and changes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ActivityFeed activities={activities} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="comments">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">Discussions</CardTitle>
                <CardDescription className="text-slate-400">
                  Team discussions and comments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-slate-400">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Discussion feature coming soon</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {isOwnerOrAdmin && (
            <TabsContent value="settings">
              <Card className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-white">
                    Workspace Settings
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Configure workspace preferences
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-slate-400">
                    <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Settings page coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>

      <Footer />

      {/* Invite Member Dialog */}
      <InviteMemberDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        workspaceId={workspaceId}
        workspaceName={workspace.name}
        onInviteSent={handleInviteSent}
      />
    </div>
  );
}
