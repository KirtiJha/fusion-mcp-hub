"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ServerCard } from "./server-card";
import type { MCPServer } from "@/types/community";
import { SearchAndFilter, SearchFilters } from "./search-and-filter";
import { ServerSubmissionForm } from "./server-submission-form";
import {
  Plus,
  Loader2,
  AlertCircle,
  TrendingUp,
  Package,
  Star,
  Download,
  Heart,
} from "lucide-react";

interface CommunityHubProps {
  initialServers?: MCPServer[];
  isLoading?: boolean;
  error?: string;
  showSubmissionModal?: boolean;
}

export function CommunityHub({
  initialServers = [],
  isLoading = false,
  error,
  showSubmissionModal = false,
}: CommunityHubProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const [servers, setServers] = useState<MCPServer[]>(initialServers);
  const [loading, setLoading] = useState(isLoading);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showSubmissionForm, setShowSubmissionForm] =
    useState(showSubmissionModal);
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    category: "",
    tags: [],
    rating: 0,
    sortBy: "downloads",
    sortOrder: "desc",
    featured: null,
    status: "approved",
  });

  // Check if user is admin
  const isAdmin = session?.user?.role === "admin";

  // Update modal state when prop changes
  useEffect(() => {
    setShowSubmissionForm(showSubmissionModal);
  }, [showSubmissionModal]);

  // Handle modal state changes and URL updates
  const handleModalChange = (open: boolean) => {
    setShowSubmissionForm(open);
    if (!open && searchParams.get("tab") === "submit") {
      // Remove the tab parameter when closing the modal
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete("tab");
      const newUrl = newSearchParams.toString()
        ? `/community?${newSearchParams.toString()}`
        : "/community";
      router.replace(newUrl);
    }
  };

  // Derived data
  const categories = useMemo(() => {
    const categorySet = new Set(servers.map((server) => server.category));
    return Array.from(categorySet).sort();
  }, [servers]);

  const popularTags = useMemo(() => {
    const tagCounts = new Map<string, number>();
    servers.forEach((server) => {
      server.tags.forEach((tag: string) => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      });
    });
    return Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag)
      .slice(0, 20);
  }, [servers]);

  const filteredServers = useMemo(() => {
    const filtered = servers.filter((server) => {
      // Status filter
      if (filters.status !== "all" && server.status !== filters.status) {
        return false;
      }

      // Search query
      if (filters.query) {
        const query = filters.query.toLowerCase();
        const searchableText = [
          server.name,
          server.description,
          server.author?.name || "",
          ...server.tags,
        ]
          .join(" ")
          .toLowerCase();

        if (!searchableText.includes(query)) {
          return false;
        }
      }

      // Category filter
      if (filters.category && server.category !== filters.category) {
        return false;
      }

      // Tags filter
      if (filters.tags.length > 0) {
        const hasAllTags = filters.tags.every((tag) =>
          server.tags.includes(tag)
        );
        if (!hasAllTags) {
          return false;
        }
      }

      // Rating filter
      if (filters.rating > 0 && server.ratingAvg < filters.rating) {
        return false;
      }

      // Featured filter - removed as featured field doesn't exist
      // if (filters.featured !== null && server.featured !== filters.featured) {
      //   return false;
      // }

      return true;
    });

    // Sort filtered results
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case "downloads":
          comparison = a.downloadCount - b.downloadCount;
          break;
        case "rating":
          comparison = a.ratingAvg - b.ratingAvg;
          break;
        case "created":
          comparison =
            new Date(a.submittedAt).getTime() -
            new Date(b.submittedAt).getTime();
          break;
        case "updated":
          comparison =
            new Date(a.lastUpdated).getTime() -
            new Date(b.lastUpdated).getTime();
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
      }

      return filters.sortOrder === "desc" ? -comparison : comparison;
    });

    return filtered;
  }, [servers, filters]);

  const stats = useMemo(() => {
    const approvedServers = servers.filter((s) => s.status === "approved");
    const totalDownloads = approvedServers.reduce(
      (sum, s) => sum + s.downloadCount,
      0
    );
    const averageRating =
      approvedServers.length > 0
        ? approvedServers.reduce((sum, s) => sum + s.ratingAvg, 0) /
          approvedServers.length
        : 0;
    // Featured count removed as featured field doesn't exist
    const featuredCount = 0;

    return {
      totalServers: approvedServers.length,
      totalDownloads,
      averageRating,
      featuredCount,
      categories: categories.length,
    };
  }, [servers, categories]);

  useEffect(() => {
    setServers(initialServers);
  }, [initialServers]);

  useEffect(() => {
    setLoading(isLoading);
  }, [isLoading]);

  const handleSubmitServer = async (data: {
    name: string;
    description: string;
    category: string;
    tags: string;
    githubUrl: string;
    version: string;
    requirements?: string;
    installation: string;
    configuration?: string;
    examples?: string;
    authorName: string;
    authorEmail: string;
    license: string;
  }) => {
    try {
      // Transform form data to match API expectations
      const transformedData = {
        name: data.name,
        description: data.description,
        version: data.version,
        language: "TypeScript", // Default language since form doesn't have this field
        category: data.category,
        icon: "🔧", // Default icon
        color: "#3b82f6", // Default color
        githubUrl: data.githubUrl,
        license: data.license,
        tags: data.tags
          .split(",")
          .map((tag: string) => tag.trim())
          .filter((tag: string) => tag.length > 0),
        author: {
          name: data.authorName,
          email: data.authorEmail,
        },
        features: [],
        useCases: [],
        tools: [],
        setupInstructions: [
          {
            step: 1,
            title: "Requirements",
            description: data.requirements || "No special requirements",
          },
          {
            step: 2,
            title: "Installation",
            description: data.installation,
          },
          {
            step: 3,
            title: "Configuration",
            description: data.configuration || "No configuration required",
          },
        ],
      };

      const response = await fetch("/api/servers/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(transformedData),
      });

      if (!response.ok) {
        throw new Error("Failed to submit server");
      }

      // Refresh servers list after successful submission
      await fetchServers();
      handleModalChange(false);
    } catch (error) {
      console.error("Submission error:", error);
      throw error;
    }
  };

  const handleRateServer = async (serverId: string, rating: number) => {
    try {
      const response = await fetch(`/api/community/servers/${serverId}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating }),
      });

      if (!response.ok) {
        throw new Error("Failed to rate server");
      }

      // Update local server data
      setServers((prev) =>
        prev.map((server) =>
          server.id === serverId
            ? {
                ...server,
                ratingAvg: rating,
                ratingCount: server.ratingCount + 1,
              }
            : server
        )
      );
    } catch (error) {
      console.error("Rating error:", error);
      throw error;
    }
  };

  const handleDownloadServer = async (serverId: string) => {
    try {
      const response = await fetch(
        `/api/community/servers/${serverId}/download`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to track download");
      }

      // Update local download count
      setServers((prev) =>
        prev.map((server) =>
          server.id === serverId
            ? { ...server, downloadCount: server.downloadCount + 1 }
            : server
        )
      );
    } catch (error) {
      console.error("Download tracking error:", error);
      throw error;
    }
  };

  const fetchServers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/community/servers");

      if (!response.ok) {
        throw new Error("Failed to fetch servers");
      }

      const data = await response.json();
      setServers(data.servers || []);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load community servers: {error}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">MCP Community Hub</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Discover, share, and collaborate on Model Context Protocol servers.
          Join our growing community of developers building the future of AI
          interactions.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{stats.totalServers}</p>
                <p className="text-sm text-muted-foreground">Total Servers</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Download className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  {stats.totalDownloads.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Downloads</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-2xl font-bold">
                  {stats.averageRating.toFixed(1)}
                </p>
                <p className="text-sm text-muted-foreground">Avg Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Heart className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{stats.featuredCount}</p>
                <p className="text-sm text-muted-foreground">Featured</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-2xl font-bold">{stats.categories}</p>
                <p className="text-sm text-muted-foreground">Categories</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions Bar */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-semibold">Browse Servers</h2>
          <Badge variant="secondary">
            {filteredServers.length} server
            {filteredServers.length !== 1 ? "s" : ""}
          </Badge>
        </div>

        <Dialog open={showSubmissionForm} onOpenChange={handleModalChange}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Submit Server
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogTitle className="sr-only">Submit MCP Server</DialogTitle>
            <ServerSubmissionForm
              onSubmit={handleSubmitServer}
              onCancel={() => handleModalChange(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filters */}
      <SearchAndFilter
        filters={filters}
        onFiltersChange={setFilters}
        categories={categories}
        popularTags={popularTags}
        totalResults={filteredServers.length}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Main Content */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All Servers</TabsTrigger>
          <TabsTrigger value="featured">Featured</TabsTrigger>
          <TabsTrigger value="recent">Recently Added</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <ServersGrid
            servers={filteredServers}
            viewMode={viewMode}
            loading={loading}
            onRate={handleRateServer}
            onDownload={handleDownloadServer}
            isAdmin={isAdmin}
          />
        </TabsContent>

        <TabsContent value="featured" className="space-y-6">
          <ServersGrid
            servers={filteredServers}
            viewMode={viewMode}
            loading={loading}
            onRate={handleRateServer}
            onDownload={handleDownloadServer}
            isAdmin={isAdmin}
          />
        </TabsContent>

        <TabsContent value="recent" className="space-y-6">
          <ServersGrid
            servers={filteredServers
              .sort(
                (a, b) =>
                  new Date(b.submittedAt).getTime() -
                  new Date(a.submittedAt).getTime()
              )
              .slice(0, 20)}
            viewMode={viewMode}
            loading={loading}
            onRate={handleRateServer}
            onDownload={handleDownloadServer}
            isAdmin={isAdmin}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ServersGrid({
  servers,
  viewMode,
  loading,
  onRate,
  onDownload,
  isAdmin = false,
}: {
  servers: MCPServer[];
  viewMode: "grid" | "list";
  loading: boolean;
  onRate: (serverId: string, rating: number) => Promise<void>;
  onDownload: (serverId: string) => Promise<void>;
  isAdmin?: boolean;
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading servers...</p>
        </div>
      </div>
    );
  }

  if (servers.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <CardTitle className="mb-2">No Servers Found</CardTitle>
          <CardDescription>
            Try adjusting your search filters or browse different categories.
          </CardDescription>
        </CardContent>
      </Card>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="space-y-4">
        {servers.map((server) => (
          <ServerCard
            key={server.id}
            server={server}
            variant="list"
            onRate={onRate}
            onDownload={onDownload}
            showAdminActions={isAdmin}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {servers.map((server) => (
        <ServerCard
          key={server.id}
          server={server}
          variant="grid"
          onRate={onRate}
          onDownload={onDownload}
          showAdminActions={isAdmin}
        />
      ))}
    </div>
  );
}
