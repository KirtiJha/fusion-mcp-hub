"use client";
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  GitBranch,
  Package,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SubmissionReviewModal } from "./submission-review-modal";
import { AdminStats } from "./admin-stats";
import type { ServerSubmissionDocument } from "@/types/community";

interface ApiResponse {
  success: boolean;
  data: ServerSubmissionDocument[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
  };
}

export function AdminDashboard() {
  const [submissions, setSubmissions] = useState<ServerSubmissionDocument[]>(
    []
  );
  const [filteredSubmissions, setFilteredSubmissions] = useState<
    ServerSubmissionDocument[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedSubmission, setSelectedSubmission] =
    useState<ServerSubmissionDocument | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/submissions");

      if (!response.ok) {
        throw new Error("Failed to fetch submissions");
      }

      const data: ApiResponse = await response.json();

      if (data.success) {
        setSubmissions(data.data);
        setFilteredSubmissions(data.data);
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  useEffect(() => {
    let filtered = submissions;

    // Filter by status
    if (activeTab !== "all") {
      filtered = filtered.filter((sub) => sub.status === activeTab);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (sub) =>
          sub.serverData.name
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          sub.serverData.description
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          sub.serverData.author?.name
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase())
      );
    }

    // Sort submissions
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return (
            new Date(b.submittedAt).getTime() -
            new Date(a.submittedAt).getTime()
          );
        case "oldest":
          return (
            new Date(a.submittedAt).getTime() -
            new Date(b.submittedAt).getTime()
          );
        case "name":
          return (a.serverData.name || "").localeCompare(
            b.serverData.name || ""
          );
        default:
          return 0;
      }
    });

    setFilteredSubmissions(filtered);
  }, [submissions, activeTab, searchQuery, sortBy]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "needs_changes":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "approved":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "needs_changes":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const getStatusCounts = () => {
    const counts = {
      all: submissions.length,
      pending: submissions.filter((s) => s.status === "pending").length,
      approved: submissions.filter((s) => s.status === "approved").length,
      rejected: submissions.filter((s) => s.status === "rejected").length,
      needs_changes: submissions.filter((s) => s.status === "needs_changes")
        .length,
    };
    return counts;
  };

  const handleReview = (submission: ServerSubmissionDocument) => {
    setSelectedSubmission(submission);
    setShowReviewModal(true);
  };

  const handleReviewComplete = () => {
    setShowReviewModal(false);
    setSelectedSubmission(null);
    fetchSubmissions(); // Refresh the list
  };

  const statusCounts = getStatusCounts();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-white">Loading admin dashboard...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Admin Dashboard
          </h1>
          <p className="text-slate-400">
            Manage server submissions and approvals
          </p>
        </div>

        {/* Stats Cards */}
        <AdminStats submissions={submissions} />

        {/* Filters and Search */}
        <Card className="mb-6 bg-gray-900/50 border-gray-800">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex flex-1 gap-4 w-full sm:w-auto">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search submissions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40 bg-gray-800 border-gray-700 text-white">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="name">Name A-Z</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submissions Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-5 bg-gray-900/50 border border-gray-800">
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-blue-600"
            >
              All ({statusCounts.all})
            </TabsTrigger>
            <TabsTrigger
              value="pending"
              className="data-[state=active]:bg-yellow-600"
            >
              Pending ({statusCounts.pending})
            </TabsTrigger>
            <TabsTrigger
              value="approved"
              className="data-[state=active]:bg-green-600"
            >
              Approved ({statusCounts.approved})
            </TabsTrigger>
            <TabsTrigger
              value="rejected"
              className="data-[state=active]:bg-red-600"
            >
              Rejected ({statusCounts.rejected})
            </TabsTrigger>
            <TabsTrigger
              value="needs_changes"
              className="data-[state=active]:bg-orange-600"
            >
              Needs Changes ({statusCounts.needs_changes})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4">
            {filteredSubmissions.length === 0 ? (
              <Card className="bg-gray-900/50 border-gray-800">
                <CardContent className="p-12 text-center">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">
                    No submissions found
                  </h3>
                  <p className="text-gray-400">
                    {activeTab === "all"
                      ? "No server submissions available."
                      : `No ${activeTab} submissions found.`}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredSubmissions.map((submission) => (
                  <Card
                    key={submission.submissionId}
                    className="bg-gray-900/50 border-gray-800 hover:border-gray-700 transition-colors"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-white truncate">
                              {submission.serverData.name}
                            </h3>
                            <Badge
                              className={`border ${getStatusColor(
                                submission.status
                              )}`}
                            >
                              <div className="flex items-center gap-1">
                                {getStatusIcon(submission.status)}
                                <span className="capitalize">
                                  {submission.status.replace("_", " ")}
                                </span>
                              </div>
                            </Badge>
                          </div>

                          <p className="text-gray-300 mb-3 line-clamp-2">
                            {submission.serverData.description}
                          </p>

                          <div className="flex items-center gap-6 text-sm text-gray-400">
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              <span>{submission.serverData.author?.name}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Package className="h-4 w-4" />
                              <span>{submission.serverData.category}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <GitBranch className="h-4 w-4" />
                              <span>v{submission.serverData.version}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>
                                {new Date(
                                  submission.submittedAt
                                ).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReview(submission)}
                            className="border-gray-700 hover:border-gray-600"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Review
                          </Button>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleReview(submission)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Review Modal */}
        {showReviewModal && selectedSubmission && (
          <SubmissionReviewModal
            submission={selectedSubmission}
            isOpen={showReviewModal}
            onClose={() => setShowReviewModal(false)}
            onReviewComplete={handleReviewComplete}
          />
        )}
      </div>
    </div>
  );
}
