"use client";

import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink, Code, Book, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MCPServerCard from "@/components/MCPServerCard";
import { AddServerFromGitHubModal } from "@/components/AddServerFromGitHubModal";
import { useServers } from "@/hooks/useServers";
import { Navigation } from "@/components/navigation";

export default function ServersPage() {
  const { servers, isLoading, error } = useServers();
  const router = useRouter();

  const handleCardClick = (serverId: string) => {
    router.push(`/servers/${serverId}`);
  };

  return (
    <>
      <Navigation />
      <div className="min-h-screen">
        {/* Header */}
        <header className="bg-slate-900/50 backdrop-blur-sm border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Link
                  href="/"
                  className="inline-flex items-center text-slate-300 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Back to Home
                </Link>
                <div className="h-6 w-px bg-slate-700"></div>
                <h1 className="text-2xl font-bold text-white">MCP Servers</h1>
              </div>
              <AddServerFromGitHubModal />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-white mb-4">
                Explore Our MCP Servers
              </h2>
              <p className="text-xl text-slate-300 max-w-3xl mx-auto">
                Deep dive into each Model Context Protocol server with detailed
                documentation, setup guides, and comprehensive tool references.
              </p>
            </motion.div>

            {/* Loading State */}
            {isLoading && (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
                <span className="ml-3 text-lg text-slate-300">
                  Loading servers...
                </span>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="bg-red-900/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg text-center">
                <p className="font-semibold">Error loading servers</p>
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Servers Grid */}
            {!isLoading && !error && (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                {servers.map((server, index) => (
                  <MCPServerCard
                    key={server.id}
                    server={server}
                    index={index}
                    onCardClick={handleCardClick}
                  />
                ))}
              </div>
            )}

            {/* No Servers Message */}
            {!isLoading && !error && servers.length === 0 && (
              <div className="text-center py-20">
                <p className="text-xl text-slate-400">
                  No servers available yet.
                </p>
              </div>
            )}

            {/* Additional Resources */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-20 bg-slate-900/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-slate-800"
            >
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-white mb-4">
                  Additional Resources
                </h3>
                <p className="text-slate-300">
                  Get more help and resources to make the most of our MCP
                  servers.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link
                  href="/docs"
                  className="text-center p-6 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-all duration-300 hover:scale-105 cursor-pointer group"
                >
                  <Book className="w-8 h-8 text-blue-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                  <h4 className="font-semibold text-white mb-2">
                    Documentation
                  </h4>
                  <p className="text-sm text-slate-400 mb-4">
                    Comprehensive guides and API references
                  </p>
                  <span className="text-blue-400 hover:text-blue-300 font-medium">
                    Read Docs →
                  </span>
                </Link>

                <Link
                  href="/composition"
                  className="text-center p-6 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-all duration-300 hover:scale-105 cursor-pointer group"
                >
                  <Code className="w-8 h-8 text-green-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                  <h4 className="font-semibold text-white mb-2">Examples</h4>
                  <p className="text-sm text-slate-400 mb-4">
                    Sample workflows and implementation patterns
                  </p>
                  <span className="text-green-400 hover:text-green-300 font-medium">
                    View Examples →
                  </span>
                </Link>

                <a
                  href="https://github.com/modelcontextprotocol"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center p-6 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-all duration-300 hover:scale-105 cursor-pointer group"
                >
                  <ExternalLink className="w-8 h-8 text-purple-400 mx-auto mb-4 group-hover:scale-110 transition-transform" />
                  <h4 className="font-semibold text-white mb-2">GitHub</h4>
                  <p className="text-sm text-slate-400 mb-4">
                    Source code and issue tracking
                  </p>
                  <span className="text-purple-400 hover:text-purple-300 font-medium">
                    View Source →
                  </span>
                </a>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    </>
  );
}
