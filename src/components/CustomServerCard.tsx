"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Download, Copy, ExternalLink, Layers, Zap, Trash2 } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { CopyToWorkspaceDialog } from "@/components/workspace";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";

interface CustomServer {
  _id?: string;
  id: string;
  name: string;
  description: string;
  category: string | null;
  icon: string | null;
  color: string | null;
  selectedServers: Array<{
    serverId: string;
    serverName: string;
    tools: Array<{
      name: string;
      description: string;
      parameters?: string[];
      example?: string;
      serverId?: string;
      serverName?: string;
    }>;
    endpoint: string;
    isLocal: boolean;
  }>;
  deploymentConfig: {
    type: "local" | "remote";
    port: number;
    bridgePort?: number;
    healthEndpoint?: string;
    toolsEndpoint?: string;
  };
  status: string;
  createdAt: string;
  updatedAt?: string;
  serverUrl?: string;
  healthEndpoint?: string;
  toolsEndpoint?: string;
  mcpConfig?: Record<string, unknown>;
}

interface CustomServerCardProps {
  server: CustomServer;
  index: number;
  onCardClick: (serverId: string) => void;
  onDelete?: () => void;
}

export function CustomServerCard({
  server,
  index,
  onCardClick,
  onDelete,
}: CustomServerCardProps) {
  const [showSourceServersModal, setShowSourceServersModal] = useState(false);
  const [showToolsModal, setShowToolsModal] = useState(false);
  const [showCopyDialog, setShowCopyDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { currentWorkspace } = useWorkspaceContext();
  const { toast } = useToast();

  const totalTools =
    server.selectedServers?.reduce((total, s) => total + s.tools.length, 0) ||
    0;
  const totalServers = server.selectedServers?.length || 0;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`/api/custom-servers/${server.id}/download`, "_blank");
  };

  const handleViewDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCardClick(server.id);
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowCopyDialog(true);
  };

  const handleSourceServersClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowSourceServersModal(true);
  };

  const handleToolsClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowToolsModal(true);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteDialog(true);
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/custom-servers/${server.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete server");
      }

      toast({
        title: "Server Deleted",
        description: `${server.name} has been successfully deleted.`,
      });

      // Call the onDelete callback to refresh the list
      if (onDelete) {
        onDelete();
      }
    } catch (error) {
      console.error("Error deleting server:", error);
      toast({
        title: "Delete Failed",
        description:
          error instanceof Error ? error.message : "Failed to delete server",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const handleCloseSourceServersModal = (open: boolean) => {
    setShowSourceServersModal(open);
  };

  const handleCloseToolsModal = (open: boolean) => {
    setShowToolsModal(open);
  };

  return (
    <>
      <TooltipProvider>
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
          className="group relative"
        >
          <Card className="relative h-full bg-gradient-to-br from-slate-900/90 to-slate-800/90 border border-slate-700/50 hover:border-slate-600/80 transition-all duration-300 overflow-hidden backdrop-blur-sm">
            {/* Gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-cyan-500/0 group-hover:from-blue-500/5 group-hover:to-cyan-500/5 transition-all duration-300 pointer-events-none" />

            {/* Floating action buttons on bottom left border */}
            <div className="absolute bottom-0 left-0 right-0 flex gap-1 px-3 py-2 border-t border-slate-700/0 group-hover:border-slate-700/80 bg-slate-900/0 group-hover:bg-slate-900/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleDownload}
                    className="h-7 w-7 hover:bg-blue-600/90 hover:text-white transition-all"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="bg-slate-900 border-slate-600 text-white"
                >
                  <p className="text-xs font-medium">Download</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleCopy}
                    className="h-7 w-7 hover:bg-purple-600/90 hover:text-white transition-all"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="bg-slate-900 border-slate-600 text-white"
                >
                  <p className="text-xs font-medium">Copy to Workspace</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleViewDetails}
                    className="h-7 w-7 hover:bg-cyan-600/90 hover:text-white transition-all"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="bg-slate-900 border-slate-600 text-white"
                >
                  <p className="text-xs font-medium">View Details</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handleDelete}
                    className="h-7 w-7 hover:bg-red-600/90 hover:text-white transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  className="bg-slate-900 border-slate-600 text-white"
                >
                  <p className="text-xs font-medium">Delete Server</p>
                </TooltipContent>
              </Tooltip>
            </div>

            <CardContent
              className="p-4 relative cursor-pointer"
              onClick={() => onCardClick(server.id)}
            >
              {/* Header with icon and title */}
              <div className="flex items-start gap-3 mb-3">
                <div className="relative">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all duration-300">
                    <Layers className="h-5 w-5 text-white" />
                  </div>
                  {/* Pulse animation on hover */}
                  <div className="absolute inset-0 rounded-xl bg-blue-500/20 group-hover:animate-ping" />
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <h3 className="font-semibold text-white text-base line-clamp-1 group-hover:text-blue-300 transition-colors">
                    {server.name}
                  </h3>
                  <Badge
                    variant="secondary"
                    className="mt-1 text-[10px] bg-slate-700/50 text-slate-300 border-0"
                  >
                    Custom
                  </Badge>
                </div>
              </div>

              {/* Description */}
              <p className="text-slate-400 text-xs mb-3 line-clamp-2 leading-relaxed">
                {server.description}
              </p>

              {/* Compact stats with icons */}
              <div className="flex items-center gap-4 mb-3">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleSourceServersClick}
                      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-400 transition-colors group/stat"
                    >
                      <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center group-hover/stat:bg-blue-500/20 transition-colors">
                        <Layers className="h-3.5 w-3.5 text-blue-400" />
                      </div>
                      <span className="font-semibold text-white">
                        {totalServers}
                      </span>
                      <span className="hidden sm:inline">Servers</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    className="bg-slate-800 border-slate-700"
                  >
                    <p className="text-xs">Source Servers</p>
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleToolsClick}
                      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors group/stat"
                    >
                      <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center group-hover/stat:bg-cyan-500/20 transition-colors">
                        <Zap className="h-3.5 w-3.5 text-cyan-400" />
                      </div>
                      <span className="font-semibold text-white">
                        {totalTools}
                      </span>
                      <span className="hidden sm:inline">Tools</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    className="bg-slate-800 border-slate-700"
                  >
                    <p className="text-xs">Total Tools</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              {/* Footer with date and status indicator */}
              <div className="flex items-center justify-between pt-2.5 mb-2 border-t border-slate-700/50">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                  <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                  {new Date(server.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                  Local
                </div>
              </div>
            </CardContent>
          </Card>
        </MotionDiv>
      </TooltipProvider>

      {/* Copy to Workspace Dialog */}
      <CopyToWorkspaceDialog
        open={showCopyDialog}
        onOpenChange={setShowCopyDialog}
        resourceType="custom-server"
        resourceId={server.id}
        resourceName={server.name}
        currentWorkspaceId={currentWorkspace?.id}
        onSuccess={() => {
          // Optionally refresh the list
          window.location.reload();
        }}
      />

      {/* Source Servers Modal */}
      <Dialog
        open={showSourceServersModal}
        onOpenChange={handleCloseSourceServersModal}
      >
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Source Servers</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {server.selectedServers && server.selectedServers.length > 0 ? (
              server.selectedServers.map((sourceServer, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-700/30 rounded-lg border border-slate-600"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-white">
                      {sourceServer.serverName}
                    </h4>
                    <Badge variant="outline" className="text-xs">
                      {sourceServer.tools.length} tools
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-4">
                No source servers configured
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Tools Modal */}
      <Dialog open={showToolsModal} onOpenChange={handleCloseToolsModal}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-3xl">
          <DialogHeader>
            <DialogTitle>All Tools ({totalTools})</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {server.selectedServers && server.selectedServers.length > 0 ? (
              server.selectedServers.map((sourceServer, serverIdx) => (
                <div key={serverIdx} className="space-y-2">
                  <h4 className="font-semibold text-blue-400 text-sm">
                    {sourceServer.serverName}
                  </h4>
                  <div className="space-y-2 pl-4">
                    {sourceServer.tools.map((tool, toolIdx) => (
                      <div
                        key={toolIdx}
                        className="p-3 bg-slate-700/30 rounded-lg border border-slate-600"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h5 className="font-medium text-white text-sm">
                              {tool.name}
                            </h5>
                            <p className="text-xs text-slate-300 mt-1">
                              {tool.description || "No description available"}
                            </p>
                          </div>
                        </div>
                        {tool.parameters && tool.parameters.length > 0 && (
                          <div className="mt-2 text-xs text-slate-400">
                            Parameters: {tool.parameters.length}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-400 text-center py-4">
                No tools available
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-slate-800 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Server</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-300">
              Are you sure you want to delete &ldquo;{server.name}&rdquo;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-700 text-white hover:bg-slate-600 border-slate-600">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
