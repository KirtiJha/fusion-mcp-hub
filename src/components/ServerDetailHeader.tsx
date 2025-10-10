"use client";

import { ArrowLeft, Github, Star, Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { MCPServer } from "@/types/community";
import { useGitHubStats, formatNumber } from "@/hooks/useGitHubStats";

interface ServerDetailHeaderProps {
  server: MCPServer;
  IconComponent: React.ComponentType<{ className?: string }>;
}

export default function ServerDetailHeader({
  server,
  IconComponent,
}: ServerDetailHeaderProps) {
  const router = useRouter();
  const githubStats = useGitHubStats(server.githubUrl);

  // Use GitHub stats if available, otherwise fallback to generated stats
  const stats = {
    downloads: githubStats.loading
      ? "..."
      : formatNumber(githubStats.downloads || 0),
    rating: 4.8, // Keep rating as static for now
    stars: githubStats.loading ? "..." : githubStats.stars.toString(),
    lastUpdate: githubStats.loading ? "Loading..." : githubStats.lastUpdate,
  };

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
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-white">{server.name}</h1>
              <span className="px-3 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full text-sm text-blue-400 shadow-lg backdrop-blur-sm">
                v{server.version}
              </span>
            </div>

            <p className="text-white/70 text-lg mb-4 max-w-2xl">
              {server.description}
            </p>

            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-white/60" />
                <span className="text-white/80">
                  {stats.downloads} downloads
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400" />
                <span className="text-white/80">
                  {stats.rating} ({stats.stars} stars)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-400 rounded-full"></span>
                <span className="text-white/80">
                  Updated {stats.lastUpdate}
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
