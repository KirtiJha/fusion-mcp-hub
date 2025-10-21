"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  MessageSquare,
  Bug,
  Star,
  Lightbulb,
  MessageCircle,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2,
  Search,
  RefreshCw,
  Calendar,
  User,
  Mail,
  ExternalLink,
} from "lucide-react";
import { Feedback, FeedbackStats, FeedbackType, FeedbackStatus, FeedbackPriority } from "@/types/feedback";

export default function AdminFeedbackPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [stats, setStats] = useState<FeedbackStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Check admin access
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (
      status === "authenticated" &&
      session?.user?.role !== "admin" &&
      !session?.user?.email?.includes("@ibm.com")
    ) {
      router.push("/");
    }
  }, [status, session, router]);

  // Load data
  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load feedback with filters
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (typeFilter !== "all") params.append("type", typeFilter);
      if (priorityFilter !== "all") params.append("priority", priorityFilter);
      if (searchQuery) params.append("search", searchQuery);

      const [feedbackRes, statsRes] = await Promise.all([
        fetch(`/api/feedback/admin?${params}`),
        fetch("/api/feedback/stats"),
      ]);

      if (feedbackRes.ok) {
        const data = await feedbackRes.json();
        setFeedback(data.feedback);
      }

      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Error loading feedback:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, statusFilter, typeFilter, priorityFilter, searchQuery]);

  const handleUpdateFeedback = async (
    feedbackId: string,
    updates: Partial<Feedback>
  ) => {
    setIsUpdating(true);
    try {
      const response = await fetch("/api/feedback/admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feedbackId,
          ...updates,
        }),
      });

      if (response.ok) {
        await loadData();
        setSelectedFeedback(null);
      }
    } catch (error) {
      console.error("Error updating feedback:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const typeIcons: Record<FeedbackType, React.ComponentType<{ className?: string }>> = {
    bug: Bug,
    feature: Star,
    suggestion: Lightbulb,
    other: MessageCircle,
  };

  const typeColors: Record<FeedbackType, string> = {
    bug: "bg-red-500/10 text-red-500 border-red-500/20",
    feature: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    suggestion: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    other: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  };

  const statusColors: Record<FeedbackStatus, string> = {
    new: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "in-progress": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    resolved: "bg-green-500/10 text-green-400 border-green-500/20",
    closed: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  };

  const priorityColors: Record<FeedbackPriority, string> = {
    low: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    medium: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    critical: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-blue-500" />
              Feedback Management
            </h1>
            <p className="text-gray-400 mt-1">
              Monitor and manage user feedback, bug reports, and feature requests
            </p>
          </div>
          <Button
            onClick={loadData}
            variant="outline"
            className="border-gray-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Total Feedback
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">
                  {stats.total}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.recentCount} in last 7 days
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Pending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-500">
                  {stats.byStatus.new + stats.byStatus["in-progress"]}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.byStatus.new} new, {stats.byStatus["in-progress"]} in progress
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Resolved
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-500">
                  {stats.byStatus.resolved + stats.byStatus.closed}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {Math.round((stats.byStatus.resolved + stats.byStatus.closed) / stats.total * 100)}% resolution rate
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Avg Resolution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-500">
                  {stats.averageResolutionTime}h
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Average time to resolve
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Type Distribution */}
        {stats && (
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Feedback Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-red-500/10 flex items-center justify-center">
                    <Bug className="w-6 h-6 text-red-500" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">
                      {stats.byType.bug}
                    </div>
                    <div className="text-xs text-gray-400">Bugs</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Star className="w-6 h-6 text-purple-500" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">
                      {stats.byType.feature}
                    </div>
                    <div className="text-xs text-gray-400">Features</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                    <Lightbulb className="w-6 h-6 text-yellow-500" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">
                      {stats.byType.suggestion}
                    </div>
                    <div className="text-xs text-gray-400">Suggestions</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">
                      {stats.byType.other}
                    </div>
                    <div className="text-xs text-gray-400">Other</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card className="bg-gray-900 border-gray-800">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search feedback..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px] bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[150px] bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="bug">Bug</SelectItem>
                  <SelectItem value="feature">Feature</SelectItem>
                  <SelectItem value="suggestion">Suggestion</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[150px] bg-gray-800 border-gray-700 text-white">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Feedback List */}
        <div className="space-y-3">
          {feedback.length === 0 ? (
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="py-12 text-center">
                <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No feedback found</p>
              </CardContent>
            </Card>
          ) : (
            feedback.map((item) => {
              const TypeIcon = typeIcons[item.type];
              return (
                <Card
                  key={item._id}
                  className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors cursor-pointer"
                  onClick={() => setSelectedFeedback(item)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${typeColors[item.type]}`}>
                        <TypeIcon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <h3 className="text-white font-semibold text-lg">
                            {item.title}
                          </h3>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Badge className={statusColors[item.status]}>
                              {item.status}
                            </Badge>
                            <Badge className={priorityColors[item.priority]}>
                              {item.priority}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {item.userName}
                          </span>
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {item.userEmail}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* Feedback Detail Dialog */}
      {selectedFeedback && (
        <Dialog open={!!selectedFeedback} onOpenChange={() => setSelectedFeedback(null)}>
          <DialogContent className="sm:max-w-[700px] bg-gray-900 border-gray-800 max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-white text-xl">
                Feedback Details
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {/* Header Info */}
              <div className="flex items-start gap-3">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${typeColors[selectedFeedback.type]}`}>
                  {(() => {
                    const Icon = typeIcons[selectedFeedback.type];
                    return <Icon className="w-6 h-6" />;
                  })()}
                </div>
                <div className="flex-1">
                  <h3 className="text-white font-semibold text-lg mb-1">
                    {selectedFeedback.title}
                  </h3>
                  <div className="flex items-center gap-2">
                    <Badge className={typeColors[selectedFeedback.type]}>
                      {selectedFeedback.type}
                    </Badge>
                    <Badge className={statusColors[selectedFeedback.status]}>
                      {selectedFeedback.status}
                    </Badge>
                    <Badge className={priorityColors[selectedFeedback.priority]}>
                      {selectedFeedback.priority}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-gray-800 rounded-lg p-4">
                <h4 className="text-white font-medium mb-2">Description</h4>
                <p className="text-gray-300 whitespace-pre-wrap">
                  {selectedFeedback.description}
                </p>
              </div>

              {/* User Info */}
              <div className="bg-gray-800 rounded-lg p-4">
                <h4 className="text-white font-medium mb-3">Submitted By</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-300">
                    <User className="w-4 h-4 text-gray-500" />
                    {selectedFeedback.userName}
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <Mail className="w-4 h-4 text-gray-500" />
                    {selectedFeedback.userEmail}
                  </div>
                  <div className="flex items-center gap-2 text-gray-300">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    {new Date(selectedFeedback.createdAt).toLocaleString()}
                  </div>
                  {selectedFeedback.metadata?.url && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <ExternalLink className="w-4 h-4 text-gray-500" />
                      <a
                        href={selectedFeedback.metadata.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline"
                      >
                        {selectedFeedback.metadata.url}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Actions */}
              <div className="space-y-3">
                <h4 className="text-white font-medium">Admin Actions</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">
                      Status
                    </label>
                    <Select
                      value={selectedFeedback.status}
                      onValueChange={(value) =>
                        handleUpdateFeedback(selectedFeedback._id!, {
                          status: value as FeedbackStatus,
                        })
                      }
                      disabled={isUpdating}
                    >
                      <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1 block">
                      Priority
                    </label>
                    <Select
                      value={selectedFeedback.priority}
                      onValueChange={(value) =>
                        handleUpdateFeedback(selectedFeedback._id!, {
                          priority: value as FeedbackPriority,
                        })
                      }
                      disabled={isUpdating}
                    >
                      <SelectTrigger className="bg-gray-800 border-gray-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-700">
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 block">
                    Admin Notes
                  </label>
                  <Textarea
                    placeholder="Add internal notes..."
                    defaultValue={selectedFeedback.adminNotes || ""}
                    onBlur={(e) => {
                      if (e.target.value !== selectedFeedback.adminNotes) {
                        handleUpdateFeedback(selectedFeedback._id!, {
                          adminNotes: e.target.value,
                        });
                      }
                    }}
                    className="bg-gray-800 border-gray-700 text-white"
                    rows={3}
                  />
                </div>
              </div>

              {selectedFeedback.resolvedAt && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-green-400 text-sm">
                    <CheckCircle className="w-4 h-4" />
                    <span>
                      Resolved on {new Date(selectedFeedback.resolvedAt).toLocaleDateString()}
                      {selectedFeedback.resolvedBy && ` by ${selectedFeedback.resolvedBy}`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
