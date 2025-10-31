"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { usePlayground } from "@/contexts/PlaygroundContext";
import ChatInterface from "./ChatInterface";
import ModelSelector from "./ModelSelector";
import AgentExecutionModeSelector from "./AgentExecutionModeSelector";
import ServerToolSelector from "./ServerToolSelector";
import { MCPServer } from "@/types/community";
import { Loader2 } from "lucide-react";

export default function PlaygroundClient() {
  const searchParams = useSearchParams();
  const serverId = searchParams.get("server");
  const { addServer, session } = usePlayground();
  const [servers, setServers] = useState<MCPServer[]>([]);
  const [isLoadingServers, setIsLoadingServers] = useState(true);

  // Fetch all servers from the database
  useEffect(() => {
    async function fetchServers() {
      try {
        const response = await fetch("/api/servers?limit=1000");
        const data = await response.json();
        if (data.success) {
          setServers(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch servers:", error);
      } finally {
        setIsLoadingServers(false);
      }
    }

    fetchServers();
  }, []);

  // If coming from server detail page, add that server
  useEffect(() => {
    if (serverId && servers.length > 0) {
      const server = servers.find((s) => s.id === serverId);
      if (server && !session.servers.some((s) => s.server.id === serverId)) {
        addServer(server);
      }
    }
  }, [serverId, servers, addServer, session.servers]);

  if (isLoadingServers) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-140px)]">
      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[calc(100vh-180px)]">
          {/* Chat Interface - Main Area */}
          <div className="lg:col-span-8 xl:col-span-9">
            <ChatInterface />
          </div>

          {/* Sidebar - Model & Server Selection */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-6">
            {/* Model Selector */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 shadow-xl overflow-hidden">
              <div className="border-b border-gray-800/50 px-5 py-4 bg-gradient-to-r from-blue-500/5 to-purple-500/5">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  AI Configuration
                </h2>
              </div>
              <div className="p-5 space-y-4">
                <ModelSelector />
                <AgentExecutionModeSelector />
              </div>
            </div>

            {/* Server & Tool Selector */}
            <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 shadow-xl overflow-hidden">
              <div className="border-b border-gray-800/50 px-5 py-4 bg-gradient-to-r from-purple-500/5 to-pink-500/5">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                  MCP Servers
                </h2>
              </div>
              <div className="p-5">
                <ServerToolSelector availableServers={servers} />
              </div>
            </div>

            {/* Local Server Testing Info */}
            <div className="bg-blue-500/5 backdrop-blur-sm rounded-2xl border border-blue-500/20 shadow-xl overflow-hidden">
              <div className="p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center mt-0.5">
                    <svg className="w-3 h-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1 space-y-2">
                    <h3 className="text-xs font-semibold text-blue-400">
                      Testing with Local Servers
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Local MCP servers (proxy mode) may show inconsistent behavior as the AI learns the correct tool parameters through trial and error.
                    </p>
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-blue-500/40 mt-1.5 flex-shrink-0"></div>
                        <p className="text-xs text-gray-500">
                          <span className="text-gray-400 font-medium">Proxy Server:</span> Ensure <code className="px-1.5 py-0.5 bg-gray-800/50 rounded text-blue-400 font-mono text-[10px]">fmcp-proxy start</code> is running
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-blue-500/40 mt-1.5 flex-shrink-0"></div>
                        <p className="text-xs text-gray-500">
                          <span className="text-gray-400 font-medium">Config:</span> MCP servers must be in <code className="px-1.5 py-0.5 bg-gray-800/50 rounded text-blue-400 font-mono text-[10px]">mcp.json</code>
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-blue-500/40 mt-1.5 flex-shrink-0"></div>
                        <p className="text-xs text-gray-500">
                          <span className="text-gray-400 font-medium">Retry:</span> AI will self-correct on parameter errors
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-green-500/40 mt-1.5 flex-shrink-0"></div>
                        <p className="text-xs text-gray-500">
                          <span className="text-gray-400 font-medium">Remote Servers:</span> Work consistently with full schemas
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
