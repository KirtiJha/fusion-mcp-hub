"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Wifi, WifiOff } from "lucide-react";
import type { MCPServer } from "@/data/mcpServers";
import ToolTestingInterface from "./ToolTestingInterface";
import { useMCPConnection } from "@/hooks/useMCPConnection";

interface ServerTestingTabProps {
  server: MCPServer;
}

export default function ServerTestingTab({ server }: ServerTestingTabProps) {
  const [endpoint, setEndpoint] = useState(
    server.defaultEndpoint || "ws://localhost:3001"
  );
  const { getConnection, connect, loading } = useMCPConnection();
  const connection = getConnection(server.id);

  const handleConnect = async () => {
    if (!endpoint.trim()) return;
    try {
      await connect(server.id, endpoint.trim());
    } catch (error) {
      console.error("Connection failed:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto px-6 py-8"
    >
      {/* Connection Section */}
      {!connection && (
        <div className="mb-8 p-6 bg-slate-800/30 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <WifiOff className="w-5 h-5 text-slate-400" />
            <h3 className="text-lg font-semibold text-slate-200">
              Connect to MCP Server
            </h3>
          </div>
          <p className="text-sm text-slate-400 mb-4">
            Connect to the MCP server to test tools with live data. Make sure
            your MCP server is running.
          </p>
          <div className="flex gap-3">
            <input
              type="text"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder={`WebSocket endpoint (e.g., ${
                server.defaultEndpoint || "ws://localhost:3001"
              })`}
              className="flex-1 px-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:border-blue-400 focus:outline-none transition-colors"
            />
            <button
              onClick={handleConnect}
              disabled={loading || !endpoint.trim()}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white animate-spin rounded-full" />
                  Connecting...
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4" />
                  Connect
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Connected Status */}
      {connection && (
        <div className="mb-8 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
          <div className="flex items-center gap-3">
            <Wifi className="w-5 h-5 text-green-400" />
            <div>
              <h3 className="text-sm font-medium text-green-400">
                Connected to MCP Server
              </h3>
              <p className="text-xs text-slate-400">
                Ready to test tools with live data
              </p>
            </div>
          </div>
        </div>
      )}

      <ToolTestingInterface server={server} />
    </motion.div>
  );
}
