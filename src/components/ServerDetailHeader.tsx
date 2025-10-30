"use client";

import {
  ArrowLeft,
  Github,
  Star,
  Download,
  Eye,
  Cloud,
  User,
  HardDrive,
  Monitor,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { MCPServer } from "@/types/community";
import { Badge } from "@/components/ui/badge";

interface ServerDetailHeaderProps {
  server: MCPServer;
  IconComponent: React.ComponentType<{ className?: string }>;
}

// Helper function to format numbers
const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "k";
  }
  return num.toString();
};

// Helper function to format date as relative time
const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
};

export default function ServerDetailHeader({
  server,
  IconComponent,
}: ServerDetailHeaderProps) {
  const router = useRouter();

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-slate-900/40 to-slate-800/40 backdrop-blur-2xl shadow-2xl"
    >
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to servers</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push(`/playground?server=${server.id}`)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 rounded-xl transition-all shadow-lg backdrop-blur-sm"
            >
              <Star className="w-4 h-4" />
              <span className="text-sm">Test in Playground</span>
            </button>
            <button
              onClick={() =>
                server.githubUrl && window.open(server.githubUrl, "_blank")
              }
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-slate-800/60 to-slate-700/60 hover:from-slate-700/80 hover:to-slate-600/80 rounded-xl transition-all shadow-lg backdrop-blur-sm"
            >
              <Github className="w-4 h-4" />
              <span className="text-sm">View Source</span>
            </button>
            {/* Install button hidden for now */}
            {/* <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 rounded-xl transition-all shadow-lg">
              <Download className="w-4 h-4" />
              <span className="text-sm">Install</span>
            </button> */}
          </div>
        </div>

        <div className="flex items-start gap-6">
          <div
            className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${server.color} flex items-center justify-center shadow-lg`}
          >
            <IconComponent className="w-10 h-10 text-white" />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="text-3xl font-bold text-white">{server.name}</h1>
              <span className="px-3 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full text-sm text-blue-400 shadow-lg backdrop-blur-sm">
                v{server.version}
              </span>
              {server.hostingType === "local" && (
                <Badge className="bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-400 border-blue-500/30">
                  <HardDrive className="w-3 h-3 mr-1" />
                  Local
                </Badge>
              )}
              {server.hostingType === "remote" && (
                <Badge className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border-green-500/30">
                  <Cloud className="w-3 h-3 mr-1" />
                  Remote
                </Badge>
              )}
              {server.hostingType === "both" && (
                <Badge className="bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-400 border-purple-500/30">
                  <Monitor className="w-3 h-3 mr-1" />
                  Both
                </Badge>
              )}
            </div>

            <p className="text-white/70 text-lg mb-2 max-w-2xl">
              {server.description}
            </p>

            {/* Author Info */}
            {server.author && (
              <div className="flex items-center gap-2 mb-4 text-sm text-white/60">
                <User className="w-4 h-4" />
                <span>by</span>
                {server.author.githubUsername ? (
                  <a
                    href={`https://github.com/${server.author.githubUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    {server.author.name}
                  </a>
                ) : (
                  <span className="text-white/80">{server.author.name}</span>
                )}
              </div>
            )}

            <div className="flex items-center gap-6 text-sm flex-wrap">
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-white/60" />
                <span className="text-white/80">
                  {formatNumber(server.downloadCount || 0)} downloads
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-white/60" />
                <span className="text-white/80">
                  {formatNumber(server.viewCount || 0)} views
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400" />
                <span className="text-white/80">
                  {(server.ratingAvg || 0).toFixed(1)} (
                  {server.ratingCount || 0} ratings)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                <span className="text-white/80">
                  Updated {formatRelativeTime(new Date(server.lastUpdated))}
                </span>
              </div>
              <div className="px-3 py-1 bg-white/10 rounded-full">
                <span className="text-white/80">{server.language}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
