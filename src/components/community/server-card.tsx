"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Star,
  Download,
  ExternalLink,
  GitBranch,
  Calendar,
  User,
  Package,
  FileText,
  Shield,
  AlertTriangle,
  Edit,
  Trash2,
  Eye,
  Cloud,
} from "lucide-react";
import type { MCPServer } from "@/types/community";
import { AdminServerEdit } from "@/components/admin/AdminServerEdit";

interface ServerCardProps {
  server: MCPServer;
  onRate?: (serverId: string, rating: number) => Promise<void>;
  onDownload?: (serverId: string) => Promise<void>;
  variant?: "grid" | "list";
  showAdminActions?: boolean;
}

export function ServerCard({
  server,
  onRate,
  onDownload,
  variant = "grid",
  showAdminActions = false,
}: ServerCardProps) {
  const [isRating, setIsRating] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentServer, setCurrentServer] = useState<MCPServer>(server);

  const handleRate = async (rating: number) => {
    if (!onRate) return;

    setIsRating(true);
    try {
      await onRate(server.id, rating);
      setUserRating(rating);
    } catch (error) {
      console.error("Failed to rate server:", error);
    } finally {
      setIsRating(false);
    }
  };

  const handleDownload = async () => {
    if (!onDownload) {
      // Default download behavior - open GitHub
      window.open(server.githubUrl, "_blank");
      return;
    }

    try {
      await onDownload(server.id);
    } catch (error) {
      console.error("Failed to track download:", error);
      // Still open GitHub on error
      window.open(server.githubUrl, "_blank");
    }
  };

  const handleServerUpdate = (updatedServer: MCPServer) => {
    setCurrentServer(updatedServer);
    // Refresh the page to show updated data
    window.location.reload();
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const StatusBadge = () => {
    switch (server.status) {
      case "approved":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <Shield className="h-3 w-3 mr-1" />
            Verified
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            <AlertTriangle className="h-3 w-3 mr-1" />
            Rejected
          </Badge>
        );
      default:
        return null;
    }
  };

  const RatingStars = ({
    rating,
    interactive = false,
    size = "sm",
  }: {
    rating: number;
    interactive?: boolean;
    size?: "sm" | "md";
  }) => {
    const starSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";

    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            title={`Rate ${star} star${star !== 1 ? "s" : ""}`}
            disabled={!interactive || isRating}
            onClick={() => interactive && handleRate(star)}
            onMouseEnter={() => interactive && setHoveredRating(star)}
            onMouseLeave={() => interactive && setHoveredRating(0)}
            className={`${
              interactive ? "cursor-pointer hover:scale-110" : "cursor-default"
            } transition-transform`}
          >
            <Star
              className={`${starSize} ${
                star <= (interactive ? hoveredRating || userRating : rating)
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  if (variant === "list") {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-semibold text-lg">{server.name}</h3>
                    <StatusBadge />
                    {server.hostingType === "remote" && (
                      <Badge
                        variant="secondary"
                        className="bg-green-500/10 text-green-600 border-green-500/30"
                      >
                        <Cloud className="h-3 w-3 mr-1" />
                        Remote
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground text-sm mb-2">
                    {server.description.length > 120
                      ? `${server.description.slice(0, 120)}...`
                      : server.description}
                  </p>
                  {server.author && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <User className="h-3 w-3" />
                      <span>by {server.author.name}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end space-y-2">
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Download className="h-4 w-4 mr-1" />
                      {formatNumber(server.downloadCount || 0)}
                    </div>
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      {formatNumber(server.viewCount || 0)} views
                    </div>
                    <div className="flex items-center">
                      <RatingStars rating={server.ratingAvg || 0} />
                      <span className="ml-1">({server.ratingCount || 0})</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <FileText className="h-4 w-4 mr-1" />
                          Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <ServerDetailDialog server={server} onRate={onRate} />
                      </DialogContent>
                    </Dialog>
                    <Button onClick={handleDownload} size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Install
                    </Button>
                    {showAdminActions && (
                      <>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button variant="destructive" size="sm">
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <Badge variant="outline">{server.category}</Badge>
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    {server.author?.name || "Unknown"}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {new Date(server.submittedAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {server.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {server.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{server.tags.length - 3}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="h-full flex flex-col hover:shadow-lg transition-shadow group">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <CardTitle className="text-lg group-hover:text-primary transition-colors">
                  {server.name}
                </CardTitle>
                <StatusBadge />
                {server.hostingType === "remote" && (
                  <Badge
                    variant="secondary"
                    className="bg-green-500/10 text-green-600 border-green-500/30 text-xs"
                  >
                    <Cloud className="h-3 w-3 mr-1" />
                    Remote
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Badge variant="outline">{server.category}</Badge>
                <span>v{server.version}</span>
              </div>
              {server.author && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <User className="h-3 w-3" />
                  <span>by {server.author.name}</span>
                </div>
              )}
            </div>
          </div>
          <CardDescription className="line-clamp-3 mt-2">
            {server.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col">
          <div className="flex flex-wrap gap-1 mb-4">
            {server.tags.slice(0, 4).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {server.tags.length > 4 && (
              <Badge variant="secondary" className="text-xs">
                +{server.tags.length - 4}
              </Badge>
            )}
          </div>

          <div className="mt-auto space-y-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center space-x-3">
                <div className="flex items-center">
                  <Download className="h-4 w-4 mr-1" />
                  {formatNumber(server.downloadCount || 0)}
                </div>
                <div className="flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  {formatNumber(server.viewCount || 0)}
                </div>
                <div className="flex items-center">
                  <RatingStars rating={server.ratingAvg || 0} />
                  <span className="ml-1">({server.ratingCount || 0})</span>
                </div>
              </div>
              <div className="flex items-center">
                <User className="h-4 w-4 mr-1" />
                {server.author?.name || "Unknown"}
              </div>
            </div>

            <div className="flex space-x-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="flex-1">
                    <FileText className="h-4 w-4 mr-1" />
                    Details
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                  <ServerDetailDialog server={server} onRate={onRate} />
                </DialogContent>
              </Dialog>
              <Button onClick={handleDownload} className="flex-1">
                <Download className="h-4 w-4 mr-1" />
                Install
              </Button>
            </div>
            {showAdminActions && (
              <div className="flex space-x-2 mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => setShowEditModal(true)}
                >
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button variant="destructive" size="sm" className="flex-1">
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Admin Edit Modal */}
      {showAdminActions && showEditModal && (
        <AdminServerEdit
          server={currentServer}
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onUpdate={handleServerUpdate}
        />
      )}
    </>
  );
}

function ServerDetailDialog({
  server,
  onRate,
}: {
  server: MCPServer;
  onRate?: (serverId: string, rating: number) => Promise<void>;
}) {
  return (
    <>
      <DialogHeader>
        <div className="flex items-start justify-between">
          <div>
            <DialogTitle className="text-2xl flex items-center gap-2">
              {server.name}
            </DialogTitle>
            <DialogDescription className="text-base mt-2">
              {server.description}
            </DialogDescription>
          </div>
        </div>
        <div className="flex items-center space-x-4 pt-2">
          <Badge variant="outline">{server.category}</Badge>
          <div className="flex items-center text-sm text-muted-foreground">
            <User className="h-4 w-4 mr-1" />
            {server.author?.name || "Unknown"}
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <Package className="h-4 w-4 mr-1" />v{server.version}
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <Download className="h-4 w-4 mr-1" />
            {(server.downloadCount || 0).toLocaleString()} downloads
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <Eye className="h-4 w-4 mr-1" />
            {(server.viewCount || 0).toLocaleString()} views
          </div>
        </div>
      </DialogHeader>

      <Tabs defaultValue="overview" className="mt-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="installation">Installation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Repository</h4>
                  <div className="flex items-center space-x-2">
                    <GitBranch className="h-4 w-4" />
                    <a
                      href={server.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center"
                    >
                      View on GitHub
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  <h4 className="font-medium">License</h4>
                  <p className="text-sm text-muted-foreground">
                    {server.license}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="pt-4">
              <div className="space-y-2">
                <h4 className="font-medium">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {server.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {onRate && (
            <Card>
              <CardContent className="pt-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Rate this server</h4>
                  <div className="flex items-center space-x-4">
                    <ServerCard.RatingStars
                      rating={0}
                      interactive={true}
                      size="md"
                    />
                    <span className="text-sm text-muted-foreground">
                      {server.ratingCount} rating
                      {server.ratingCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="installation" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              <div className="space-y-4">
                <h4 className="font-medium">Installation Instructions</h4>
                {server.setupInstructions &&
                server.setupInstructions.length > 0 ? (
                  server.setupInstructions.map((step) => (
                    <div key={step.step} className="space-y-2">
                      <h5 className="font-medium text-sm">
                        Step {step.step}: {step.title}
                      </h5>
                      <p className="text-sm text-muted-foreground">
                        {step.description}
                      </p>
                      {step.code && (
                        <pre className="bg-muted p-4 rounded-md text-sm overflow-x-auto">
                          {step.code}
                        </pre>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No installation instructions available.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}

const RatingStarsComponent = ({
  rating,
  size = "sm",
}: {
  rating: number;
  interactive?: boolean;
  size?: "sm" | "md";
}) => {
  const starSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${starSize} ${
            star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
        />
      ))}
    </div>
  );
};

RatingStarsComponent.displayName = "RatingStars";

ServerCard.RatingStars = RatingStarsComponent;
