"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wifi,
  WifiOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Settings,
  X,
  Play,
} from "lucide-react";
import type { MCPServer } from "@/data/mcpServers";
import { useMCPConnection } from "@/hooks/useMCPConnection";

interface ServerConnectionManagerProps {
  server: MCPServer;
  onConnectionChange?: (connected: boolean) => void;
}

export default function ServerConnectionManager({
  server,
  onConnectionChange,
}: ServerConnectionManagerProps) {
  const [showConnectionForm, setShowConnectionForm] = useState(false);
  const [endpoint, setEndpoint] = useState(server.defaultEndpoint || "");
  const { loading, connect, disconnect, getConnection, isConnected } =
    useMCPConnection();

  const connection = getConnection(server.id);
  const connected = isConnected(server.id);

  const handleConnect = async () => {
    if (!endpoint.trim()) return;

    try {
      await connect(server.id, endpoint.trim());
      setShowConnectionForm(false);
      onConnectionChange?.(true);
    } catch (error) {
      console.error("Connection failed:", error);
    }
  };

  const handleDisconnect = async () => {
    if (connection) {
      await disconnect(connection.id);
      onConnectionChange?.(false);
    }
  };

  const getStatusIcon = () => {
    // Check connected first, even if loading is true
    if (connected) {
      return <CheckCircle2 className="w-4 h-4 text-green-400" />;
    }

    if (loading) {
      return <Loader2 className="w-4 h-4 animate-spin text-blue-400" />;
    }

    if (connection?.status === "error") {
      return <AlertCircle className="w-4 h-4 text-red-400" />;
    }

    return <WifiOff className="w-4 h-4 text-gray-400" />;
  };

  const getStatusText = () => {
    // Check connected first, even if loading is true
    if (connected) return "Connected";
    if (loading) return "Connecting...";
    if (connection?.status === "error") return `Error: ${connection.error}`;
    return "Disconnected";
  };

  const getStatusColor = () => {
    // Check connected first, even if loading is true
    if (connected) return "text-green-400";
    if (loading) return "text-blue-400";
    if (connection?.status === "error") return "text-red-400";
    return "text-gray-400";
  };

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <h3 className="font-medium text-white">Server Connection</h3>
            <p className={`text-sm ${getStatusColor()}`}>{getStatusText()}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {connected ? (
            <button
              onClick={handleDisconnect}
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-red-600/80 to-red-700/80 hover:from-red-500/90 hover:to-red-600/90 rounded-lg transition-all shadow-lg text-sm"
            >
              <WifiOff className="w-4 h-4" />
              Disconnect
            </button>
          ) : (
            <button
              onClick={() => setShowConnectionForm(true)}
              disabled={loading}
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all shadow-lg text-sm"
            >
              <Wifi className="w-4 h-4" />
              Connect
            </button>
          )}

          <button
            onClick={() => setShowConnectionForm(!showConnectionForm)}
            title="Connection Settings"
            className="p-2 bg-gradient-to-r from-slate-700/60 to-slate-600/60 hover:from-slate-600/80 hover:to-slate-500/80 rounded-lg transition-all shadow-lg"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Connection Form */}
      <AnimatePresence>
        {showConnectionForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-white">Connection Settings</h4>
                <button
                  onClick={() => setShowConnectionForm(false)}
                  title="Close"
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">
                    Server Endpoint
                  </label>
                  <input
                    type="text"
                    value={endpoint}
                    onChange={(e) => setEndpoint(e.target.value)}
                    placeholder={
                      server.defaultEndpoint || "ws://localhost:3000"
                    }
                    className="w-full px-3 py-2 bg-black/20 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:border-blue-400 focus:outline-none transition-colors"
                  />
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <h4 className="text-blue-400 font-medium mb-2">
                    Connection Types:
                  </h4>
                  <ul className="text-sm text-white/70 space-y-1">
                    <li>
                      • WebSocket:{" "}
                      <code>
                        {server.defaultEndpoint || "ws://localhost:3000"}
                      </code>{" "}
                      (Recommended)
                    </li>
                    <li>
                      • STDIO: <em>Requires local bridge service</em>
                    </li>
                    <li>
                      • TCP: <em>Requires WebSocket-to-TCP bridge</em>
                    </li>
                  </ul>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                  <h4 className="text-amber-400 font-medium mb-2">
                    Local Server Setup:
                  </h4>
                  <div className="text-sm text-white/70 space-y-2">
                    <p>1. Start your {server.name} with WebSocket transport</p>
                    <p>
                      2. Connect using:{" "}
                      <code>
                        {server.defaultEndpoint || "ws://localhost:3000"}
                      </code>
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleConnect}
                    disabled={!endpoint.trim() || loading}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all shadow-lg text-sm flex-1"
                  >
                    <Play className="w-4 h-4" />
                    Connect to Server
                  </button>

                  <button
                    onClick={() => setShowConnectionForm(false)}
                    className="px-4 py-2 bg-gradient-to-r from-slate-700/60 to-slate-600/60 hover:from-slate-600/80 hover:to-slate-500/80 rounded-lg transition-all shadow-lg text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connection Info */}
      {connection && (
        <div className="p-3 rounded-lg bg-gradient-to-br from-slate-800/30 to-slate-900/30 backdrop-blur-sm">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-white/60">Endpoint:</span>
              <p className="text-white/80 font-mono text-xs truncate">
                {connection.endpoint}
              </p>
            </div>
            <div>
              <span className="text-white/60">Connected:</span>
              <p className="text-white/80 text-xs">
                {connection.lastConnected?.toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
