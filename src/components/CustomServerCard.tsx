"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Download, 
  Server, 
  Calendar,
  Settings
} from "lucide-react";
import { motion } from "framer-motion";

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

export function CustomServerCard({ server, index, onCardClick }: CustomServerCardProps) {
  const totalTools = server.selectedServers?.reduce((total, s) => total + s.tools.length, 0) || 0;
  const totalServers = server.selectedServers?.length || 0;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(`/api/custom-servers/${server.id}/download`, '_blank');
  };

  const handleViewDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCardClick(server.id);
  };

  return (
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
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center text-white bg-indigo-600"
              >
                <Server className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white text-sm line-clamp-1 group-hover:text-blue-400 transition-colors">
                  {server.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Custom Server
                </p>
              </div>
            </div>
            
            <Badge 
              variant="secondary" 
              className={`text-xs ${
                server.status === 'Deployed' 
                  ? 'bg-green-500/20 text-green-400 border-green-500/30' 
                  : 'bg-slate-500/20 text-slate-400 border-slate-500/30'
              }`}
            >
              {server.status}
            </Badge>
          </div>

          {/* Description */}
          <p className="text-slate-300 text-sm mb-4 line-clamp-2">
            {server.description}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="text-center p-2 bg-slate-700/30 rounded-lg">
              <div className="text-lg font-semibold text-blue-400">{totalServers}</div>
              <div className="text-xs text-slate-400">Source Servers</div>
            </div>
            <div className="text-center p-2 bg-slate-700/30 rounded-lg">
              <div className="text-lg font-semibold text-purple-400">{totalTools}</div>
              <div className="text-xs text-slate-400">Total Tools</div>
            </div>
          </div>

          {/* Server List */}
          {server.selectedServers && server.selectedServers.length > 0 && (
            <div className="mb-4">
              <div className="text-xs text-slate-400 mb-2">Combines:</div>
              <div className="flex flex-wrap gap-1">
                {server.selectedServers.slice(0, 2).map((sourceServer, idx) => (
                  <Badge 
                    key={idx}
                    variant="outline" 
                    className="text-xs px-2 py-1 border-slate-600 text-slate-300"
                  >
                    {sourceServer.serverName}
                  </Badge>
                ))}
                {server.selectedServers.length > 2 && (
                  <Badge 
                    variant="outline" 
                    className="text-xs px-2 py-1 border-slate-600 text-slate-400"
                  >
                    +{server.selectedServers.length - 2} more
                  </Badge>
                )}
              </div>
            </div>
          )}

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
                onClick={handleDownload}
                className="h-8 w-8 p-0 hover:bg-slate-700"
              >
                <Download className="h-3 w-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={handleViewDetails}
                className="h-8 w-8 p-0 hover:bg-slate-700"
              >
                <Settings className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}