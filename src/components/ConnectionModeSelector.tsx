"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  Zap,
  Copy,
  Check,
  ExternalLink,
  Terminal,
  Play,
  Settings,
} from "lucide-react";
import type { MCPServer } from "../data/mcpServers";

interface ConnectionModeSelectorProps {
  server: MCPServer;
  onModeChange?: (mode: "http" | "websocket") => void;
}

export default function ConnectionModeSelector({
  server,
  onModeChange,
}: ConnectionModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<"http" | "websocket">(
    "http"
  );
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  const handleModeChange = (mode: "http" | "websocket") => {
    setSelectedMode(mode);
    onModeChange?.(mode);
  };

  const copyToClipboard = (text: string, item: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(item);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  if (!server.connectionModes) {
    return (
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
        <p className="text-yellow-400 text-sm">
          Connection modes not configured for this server.
        </p>
      </div>
    );
  }

  const httpMode = server.connectionModes.http;
  const wsMode = server.connectionModes.websocket;
  const currentMode = selectedMode === "http" ? httpMode : wsMode;

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="flex gap-2">
        {httpMode?.enabled && (
          <motion.button
            onClick={() => handleModeChange("http")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedMode === "http"
                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                : "bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-slate-300"
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Globe className="w-4 h-4" />
            HTTP API
            <span className="text-xs bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded">
              Recommended
            </span>
          </motion.button>
        )}

        {wsMode?.enabled && (
          <motion.button
            onClick={() => handleModeChange("websocket")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedMode === "websocket"
                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                : "bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-slate-300"
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Zap className="w-4 h-4" />
            WebSocket
            <span className="text-xs bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded">
              Legacy
            </span>
          </motion.button>
        )}
      </div>

      {/* Connection Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedMode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50"
        >
          {currentMode && (
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  {selectedMode === "http" ? (
                    <Globe className="w-5 h-5 text-green-400" />
                  ) : (
                    <Zap className="w-5 h-5 text-blue-400" />
                  )}
                  {selectedMode === "http"
                    ? "HTTP API Connection"
                    : "WebSocket Connection"}
                </h3>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    selectedMode === "http"
                      ? "bg-green-500/20 text-green-400"
                      : "bg-blue-500/20 text-blue-400"
                  }`}
                >
                  Port {currentMode.port}
                </span>
              </div>

              {/* Description */}
              <p className="text-slate-300 text-sm">
                {currentMode.description}
              </p>

              {/* Connection Details */}
              <div className="grid gap-3">
                {/* Endpoint */}
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">
                    Endpoint
                  </label>
                  <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-600/50 rounded-lg p-3">
                    <code className="flex-1 text-sm text-slate-200 font-mono">
                      {currentMode.endpoint}
                    </code>
                    <motion.button
                      onClick={() =>
                        copyToClipboard(currentMode.endpoint || "", "endpoint")
                      }
                      className="text-slate-400 hover:text-white transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {copiedItem === "endpoint" ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                </div>

                {/* Bridge File (WebSocket only) */}
                {selectedMode === "websocket" && wsMode?.bridge && (
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">
                      Bridge File
                    </label>
                    <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-600/50 rounded-lg p-3">
                      <code className="flex-1 text-sm text-slate-200 font-mono">
                        {wsMode.bridge}
                      </code>
                      <motion.button
                        onClick={() =>
                          copyToClipboard(wsMode.bridge!, "bridge")
                        }
                        className="text-slate-400 hover:text-white transition-colors"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {copiedItem === "bridge" ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </motion.button>
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="flex gap-2 pt-2">
                  {selectedMode === "http" && (
                    <>
                      <motion.button
                        onClick={() =>
                          window.open(
                            `${currentMode.endpoint}/health`,
                            "_blank"
                          )
                        }
                        className="flex items-center gap-2 px-3 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors text-sm"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Play className="w-4 h-4" />
                        Test Health
                        <ExternalLink className="w-3 h-3" />
                      </motion.button>

                      <motion.button
                        onClick={() =>
                          window.open(`${currentMode.endpoint}/tools`, "_blank")
                        }
                        className="flex items-center gap-2 px-3 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors text-sm"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Settings className="w-4 h-4" />
                        View Tools
                        <ExternalLink className="w-3 h-3" />
                      </motion.button>
                    </>
                  )}

                  {selectedMode === "websocket" && (
                    <motion.button
                      onClick={() =>
                        copyToClipboard(`node ${wsMode?.bridge}`, "command")
                      }
                      className="flex items-center gap-2 px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors text-sm"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Terminal className="w-4 h-4" />
                      {copiedItem === "command"
                        ? "Copied!"
                        : "Copy Start Command"}
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Configuration Example */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">
                  Claude Desktop Configuration
                </label>
                <div className="bg-slate-900/50 border border-slate-600/50 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between bg-slate-800/50 px-3 py-2 border-b border-slate-600/50">
                    <span className="text-xs text-slate-400 font-mono">
                      JSON
                    </span>
                    <motion.button
                      onClick={() =>
                        copyToClipboard(getClaudeConfig(), "config")
                      }
                      className="text-slate-400 hover:text-white transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      {copiedItem === "config" ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                  <pre className="p-3 text-xs text-slate-200 font-mono overflow-x-auto">
                    <code>{getClaudeConfig()}</code>
                  </pre>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );

  function getClaudeConfig(): string {
    if (selectedMode === "http" && httpMode) {
      return JSON.stringify(
        {
          mcpServers: {
            [server.id]: {
              command: "curl",
              args: [
                "-X",
                "POST",
                `${httpMode.endpoint}/tools/{tool_name}`,
                "-H",
                "Content-Type: application/json",
                "-H",
                "Authorization: Bearer your-token",
                "-d",
                "@-",
              ],
            },
          },
        },
        null,
        2
      );
    } else if (selectedMode === "websocket" && wsMode) {
      return JSON.stringify(
        {
          mcpServers: {
            [server.id]: {
              command: "node",
              args: [wsMode.bridge || "bridge.js"],
              env: {
                SERVER_ENDPOINT: wsMode.endpoint,
              },
            },
          },
        },
        null,
        2
      );
    }
    return "{}";
  }
}
