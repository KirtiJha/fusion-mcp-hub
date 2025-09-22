"use client";

import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink, Code, Book } from "lucide-react";
import Link from "next/link";
import MCPServerCard from "@/components/MCPServerCard";
import { AddServerFromGitHubModal } from "@/components/AddServerFromGitHubModal";
import { mcpServers } from "@/data/mcpServers";

export default function ServersPage() {
  const handleCardClick = (serverId: string) => {
    // Navigation is handled by Link component in the card
    console.log("Server clicked:", serverId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Home
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-2xl font-bold text-gray-900">MCP Servers</h1>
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
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Explore Our MCP Servers
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Deep dive into each Model Context Protocol server with detailed
              documentation, setup guides, and comprehensive tool references.
            </p>
          </motion.div>

          {/* Servers Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {mcpServers.map((server, index) => (
              <MCPServerCard
                key={server.id}
                server={server}
                index={index}
                onCardClick={handleCardClick}
              />
            ))}
          </div>

          {/* Additional Resources */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-20 bg-white rounded-2xl p-8 shadow-xl"
          >
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Additional Resources
              </h3>
              <p className="text-gray-600">
                Get more help and resources to make the most of our MCP servers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <Book className="w-8 h-8 text-blue-500 mx-auto mb-4" />
                <h4 className="font-semibold text-gray-900 mb-2">
                  Documentation
                </h4>
                <p className="text-sm text-gray-600 mb-4">
                  Comprehensive guides and API references
                </p>
                <button className="text-blue-600 hover:text-blue-700 font-medium">
                  Read Docs →
                </button>
              </div>

              <div className="text-center p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <Code className="w-8 h-8 text-green-500 mx-auto mb-4" />
                <h4 className="font-semibold text-gray-900 mb-2">Examples</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Sample code and implementation patterns
                </p>
                <button className="text-green-600 hover:text-green-700 font-medium">
                  View Examples →
                </button>
              </div>

              <div className="text-center p-6 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <ExternalLink className="w-8 h-8 text-purple-500 mx-auto mb-4" />
                <h4 className="font-semibold text-gray-900 mb-2">GitHub</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Source code and issue tracking
                </p>
                <button className="text-purple-600 hover:text-purple-700 font-medium">
                  View Source →
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
