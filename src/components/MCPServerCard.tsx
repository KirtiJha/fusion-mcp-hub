"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  Zap,
  Database,
  Search,
  Settings,
  Code,
  FileText,
  Globe,
  Monitor,
} from "lucide-react";
import type { MCPServer } from "../data/mcpServers";
import type { MCPServerDocument } from "@/types/community";

interface MCPServerCardProps {
  server: MCPServer | MCPServerDocument;
  index: number;
  onCardClick: (serverId: string) => void;
}

// Category icons mapping
const categoryIcons = {
  "Salesforce Management": Zap,
  "Data Access": Database,
  "Vector Database": Search,
  Integration: Settings,
  Analytics: FileText,
  Development: Code,
};

// Generate random but consistent usage stats based on server ID
const getUsageStats = (serverId: string) => {
  const hash = serverId.split("").reduce((a, b) => {
    a = (a << 5) - a + b.charCodeAt(0);
    return a & a;
  }, 0);

  const base = Math.abs(hash) % 100;
  const multiplier = ["K", "K", "K"][Math.abs(hash) % 3];

  return `${(base + 10).toFixed(1)}${multiplier}`;
};

export default function MCPServerCard({
  server,
  index,
  onCardClick,
}: MCPServerCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const IconComponent =
    categoryIcons[server.category as keyof typeof categoryIcons] || Settings;
  const usageStats = getUsageStats(server.id);

  // Extract organization name from server name
  const getOrgHandle = (name: string) => {
    return `@${name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")}`;
  };

  return (
    <motion.div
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
              className={`w-10 h-10 rounded-lg bg-gradient-to-br ${server.color} flex items-center justify-center text-white shadow-md flex-shrink-0`}
            >
              <IconComponent className="w-5 h-5" />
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
        <div className="flex items-center justify-end gap-1 text-xs mb-2">
          <div className="flex items-center gap-1">
            {/* Connection Modes */}
            {server.connectionModes?.http?.enabled && (
              <span
                className="flex items-center gap-1 text-green-400"
                title="HTTP API Available"
              >
                <Globe className="w-3 h-3" />
                <span className="hidden sm:inline text-xs">HTTP</span>
              </span>
            )}
            {server.connectionModes?.websocket?.enabled && (
              <span
                className="flex items-center gap-1 text-blue-400"
                title="WebSocket Available"
              >
                <Zap className="w-3 h-3" />
                <span className="hidden sm:inline text-xs">WS</span>
              </span>
            )}

            {/* Hosting Type - Always show if available */}
            {server.hostingType && (
              <span className="flex items-center gap-1 text-slate-300 ml-1">
                {server.hostingType === "remote" ? (
                  <>
                    <Globe className="w-3 h-3" />
                    <span className="hidden sm:inline text-xs">Remote</span>
                  </>
                ) : server.hostingType === "both" ? (
                  <>
                    <Monitor className="w-3 h-3" />
                    <span className="hidden sm:inline text-xs">Both</span>
                  </>
                ) : (
                  <>
                    <Monitor className="w-3 h-3" />
                    <span className="hidden sm:inline text-xs">Local</span>
                  </>
                )}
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
            <span className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
              {usageStats}
            </span>
            <span className="truncate">{server.tools.length} tools</span>
          </div>

          {/* Language Badge */}
          <span className="px-2 py-0.5 bg-slate-700/50 rounded text-xs text-slate-300 flex-shrink-0 ml-2">
            {server.language}
          </span>
        </div>

        {/* Hover Effect Overlay */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          initial={false}
          animate={{ opacity: isHovered ? 1 : 0 }}
        />
      </div>
    </motion.div>
  );
}
