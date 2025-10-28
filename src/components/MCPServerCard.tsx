"use client";

import { MotionDiv } from "@/lib/motion";
import { useState } from "react";
import { Globe, Zap, Monitor, HardDrive, Cloud } from "lucide-react";
import type { MCPServer, MCPServerDocument } from "@/types/community";
import { getTechIcon } from "@/utils/iconMapping";

interface MCPServerCardProps {
  server: MCPServer | MCPServerDocument;
  index: number;
  onCardClick: (serverId: string) => void;
}

export default function MCPServerCard({
  server,
  index,
  onCardClick,
}: MCPServerCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Get appropriate tech icon
  const techIcon = getTechIcon(server.name, server.category);
  const IconComponent = techIcon.icon;

  // Extract organization name from server name
  const getOrgHandle = (name: string) => {
    return `@${name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")}`;
  };

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group relative cursor-pointer"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={() => onCardClick(server.id)}
    >
      {/* Card Container */}
      <div className="relative bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl rounded-2xl p-4 hover:from-slate-700/60 hover:to-slate-800/60 transition-all duration-300 hover:shadow-lg hover:shadow-black/20 h-full min-h-[180px] flex flex-col">
        {/* Header with Icon and Status */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {/* Server Icon */}
            <div
              className={`w-10 h-10 rounded-lg ${techIcon.bgColor} flex items-center justify-center shadow-md flex-shrink-0`}
            >
              <IconComponent className={`w-5 h-5 ${techIcon.color}`} />
            </div>

            {/* Server Info */}
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-white text-sm group-hover:text-blue-400 transition-colors truncate leading-tight mb-1">
                {server.name}
              </h3>
              <p className="text-xs text-slate-400 truncate leading-tight">
                {getOrgHandle(server.name)}
              </p>
            </div>
          </div>
        </div>

        {/* Connection Types Badge */}
        <div className="flex items-center gap-2 text-xs mb-2">
          {/* Hosting Type Badge - Prominent Display */}
          {server.hostingType === "local" && (
            <span className="flex items-center gap-1 px-2 py-1 bg-blue-500/20 text-blue-400 rounded-md border border-blue-500/30">
              <HardDrive className="w-3 h-3" />
              <span className="font-medium">Local</span>
            </span>
          )}
          {server.hostingType === "remote" && (
            <span className="flex items-center gap-1 px-2 py-1 bg-green-500/20 text-green-400 rounded-md border border-green-500/30">
              <Cloud className="w-3 h-3" />
              <span className="font-medium">Remote</span>
            </span>
          )}
          {server.hostingType === "both" && (
            <span className="flex items-center gap-1 px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded-md border border-emerald-500/30">
              <Monitor className="w-3 h-3" />
              <span className="font-medium">Both</span>
            </span>
          )}

          {/* Connection Modes - Secondary Info */}
          <div className="flex items-center gap-1 ml-auto">
            {server.connectionModes?.http?.enabled && (
              <span
                className="flex items-center gap-1 text-green-400/70"
                title="HTTP API Available"
              >
                <Globe className="w-3 h-3" />
              </span>
            )}
            {server.connectionModes?.websocket?.enabled && (
              <span
                className="flex items-center gap-1 text-blue-400/70"
                title="WebSocket Available"
              >
                <Zap className="w-3 h-3" />
              </span>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-slate-300 text-xs leading-relaxed mb-3 flex-1 overflow-hidden">
          <span className="line-clamp-3">{server.description}</span>
        </p>

        {/* Stats and Metadata */}
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="truncate">{server.tools.length} tools</span>
          </div>

          {/* Language Badge */}
          <span className="px-2 py-0.5 bg-slate-700/50 rounded text-xs text-slate-300 flex-shrink-0 ml-2">
            {server.language}
          </span>
        </div>

        {/* Hover Effect Overlay */}
        <MotionDiv
          className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0 }}
        />
      </div>
    </MotionDiv>
  );
}
