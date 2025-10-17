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
import { Download, Server, Calendar, Settings, Copy } from "lucide-react";
import { motion } from "framer-motion";
import { CopyToWorkspaceDialog } from "@/components/workspace";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";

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
}

export function CustomServerCard({
  server,
  index,
  onCardClick,
}: CustomServerCardProps) {
  const [showSourceServersModal, setShowSourceServersModal] = useState(false);
  const [showToolsModal, setShowToolsModal] = useState(false);
  const [showCopyDialog, setShowCopyDialog] = useState(false);
  const { currentWorkspace } = useWorkspaceContext();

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

  const handleCloseSourceServersModal = (open: boolean) => {
    setShowSourceServersModal(open);
  };

  const handleCloseToolsModal = (open: boolean) => {
    setShowToolsModal(open);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.1 }}
        whileHover={{ y: -4 }}
        className="group cursor-pointer"
        onClick={() => onCardClick(server.id)}
      >
        <Card className="h-full bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10">
          <CardContent className="p-6">
            {/* Header */}
            <div className="flex items-start mb-4">
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white bg-indigo-600">
                  <Server className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white text-sm line-clamp-1 group-hover:text-blue-400 transition-colors">
                    {server.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Custom Server</p>
                </div>
              </div>
            </div>

            {/* Description */}
            <p className="text-slate-300 text-sm mb-4 line-clamp-2">
              {server.description}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div
                className="text-center p-2 bg-slate-700/30 rounded-lg cursor-pointer hover:bg-slate-700/50 transition-colors"
                onClick={handleSourceServersClick}
              >
                <div className="text-lg font-semibold text-blue-400">
                  {totalServers}
                </div>
                <div className="text-xs text-slate-400">Source Servers</div>
              </div>
              <div
                className="text-center p-2 bg-slate-700/30 rounded-lg cursor-pointer hover:bg-slate-700/50 transition-colors"
                onClick={handleToolsClick}
              >
                <div className="text-lg font-semibold text-purple-400">
                  {totalTools}
                </div>
                <div className="text-xs text-slate-400">Total Tools</div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-700">
              <div className="flex items-center text-xs text-slate-400">
                <Calendar className="h-3 w-3 mr-1" />
                {new Date(server.createdAt).toLocaleDateString()}
              </div>

              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCopy}
                  className="h-8 w-8 p-0 hover:bg-slate-700"
                  title="Copy to workspace"
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDownload}
                  className="h-8 w-8 p-0 hover:bg-slate-700"
                  title="Download package"
                >
                  <Download className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleViewDetails}
                  className="h-8 w-8 p-0 hover:bg-slate-700"
                  title="View details"
                >
                  <Settings className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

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
    </>
  );
}
