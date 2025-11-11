"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Code,
  Database,
  Bot,
  Sparkles,
  Zap,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import type { MCPServer } from "@/types/community";
import { MotionDiv, MotionP } from "@/lib/motion";

interface HeroProps {
  servers?: MCPServer[];
  isLoading?: boolean;
}

export function Hero({ servers = [], isLoading = false }: HeroProps) {
  const [isQuickStartExpanded, setIsQuickStartExpanded] = useState(false);

  // Calculate stats from server data
  const serverCount = servers.length;
  const totalTools = servers.reduce(
    (total, server) => total + server.tools.length,
    0
  );

  return (
    <section className="relative overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-20">
        <div className="w-full">
          {/* Badge */}
          <MotionDiv
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex justify-center mb-6"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full glass-effect border border-purple-500/30 group hover:border-purple-400/50 transition-all duration-300">
              <Sparkles className="w-3 h-3 mr-2 text-purple-400 group-hover:animate-spin" />
              <span className="text-purple-200 text-xs font-medium tracking-wide">
                Model Context Protocol Hub
              </span>
              <div className="ml-2 w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
            </div>
          </MotionDiv>

          {/* Main Heading */}
          <MotionDiv
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="text-center mb-6"
          >
            <div className="flex items-center justify-center mb-6">
              <Logo size="lg" animated={true} className="mr-4" />
              <div className="text-left">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight">
                  <span className="text-white">Fu</span>
                  <span className="text-gradient">sion</span>
                  <span className="block text-lg sm:text-xl lg:text-2xl font-light text-blue-400 mt-1">
                    MCP Hub
                  </span>
                </h1>
              </div>
            </div>
          </MotionDiv>

          {/* Subtitle */}
          <MotionP
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed text-center"
          >
            Your hub for{" "}
            <span className="text-blue-400 font-semibold">
              Model Context Protocol servers
            </span>
            . Discover pre-built servers, create custom combinations, and
            manage them with our{" "}
            <span className="text-purple-400 font-semibold">
              powerful CLI
            </span>{" "}
            or download{" "}
            <span className="text-green-400 font-semibold">
              ready-to-use packages
            </span>{" "}
            to extend your AI tools.
          </MotionP>

          {/* Feature Pills */}
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="flex flex-wrap justify-center gap-3 mb-8"
          >
            {[
              { icon: Code, label: "Admin Tools", color: "red" },
              { icon: Database, label: "DevOps Tools", color: "blue" },
              { icon: Bot, label: "Dev Tools", color: "purple" },
              { icon: Zap, label: "Business Tools", color: "green" },
            ].map((feature, index) => (
              <MotionDiv
                key={feature.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
                className={`glass-effect rounded-full px-4 py-2 border border-${feature.color}-500/30 hover:border-${feature.color}-400/60 transition-all duration-300 group cursor-pointer`}
              >
                <div className="flex items-center space-x-2">
                  <feature.icon
                    className={`w-4 h-4 text-${feature.color}-400 group-hover:scale-110 transition-transform`}
                  />
                  <span className="text-gray-200 font-medium text-sm">
                    {feature.label}
                  </span>
                </div>
              </MotionDiv>
            ))}
          </MotionDiv>

          {/* CTA Buttons */}
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-12"
          >
            <Link href="/composition">
              <MotionDiv
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-xl font-semibold text-white shadow-xl hover:shadow-purple-500/25 transition-all duration-300 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative flex items-center">
                  <Sparkles className="w-5 h-5 mr-3 group-hover:animate-spin" />
                  Smart Composition Engine
                  <Zap className="ml-3 w-5 h-5 group-hover:scale-110 transition-transform" />
                </div>
                <div className="relative text-xs text-blue-100 mt-1 text-center">
                  AI-Powered Workflow Builder
                </div>
              </MotionDiv>
            </Link>

            <Link href="/servers">
              <MotionDiv
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group bg-gradient-to-r from-slate-800/60 to-slate-700/60 hover:from-slate-700/80 hover:to-slate-600/80 backdrop-blur-sm shadow-lg px-6 py-3 rounded-xl font-semibold text-gray-200 transition-all duration-300"
              >
                <div className="flex items-center">
                  <Code className="w-4 h-4 mr-2 text-green-400" />
                  Browse Servers
                </div>
              </MotionDiv>
            </Link>
          </MotionDiv>

          {/* Stats */}
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="flex justify-center"
          >
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl rounded-xl p-6">
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-400 mb-1">
                    {isLoading ? "..." : serverCount}
                  </div>
                  <div className="text-gray-400 text-xs">MCP Servers</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-400 mb-1">
                    {isLoading
                      ? "..."
                      : totalTools > 0
                      ? `${totalTools}+`
                      : "0"}
                  </div>
                  <div className="text-gray-400 text-xs">Specialized Tools</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-pink-400 mb-1">∞</div>
                  <div className="text-gray-400 text-xs">Possibilities</div>
                </div>
              </div>
            </div>
          </MotionDiv>

          {/* Quick Start Instructions - Hidden */}
          {false && (
            <MotionDiv
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.4 }}
              className="mt-16 max-w-4xl mx-auto"
            >
              <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-xl rounded-2xl p-8">
                <div className="text-center mb-6">
                  <button
                    onClick={() =>
                      setIsQuickStartExpanded(!isQuickStartExpanded)
                    }
                    className="flex items-center justify-center gap-3 mx-auto hover:bg-slate-700/30 rounded-lg px-4 py-2 transition-colors group"
                  >
                    <h3 className="text-xl font-bold text-white">
                      🚀 Quick Start Testing
                    </h3>
                    {isQuickStartExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                    )}
                  </button>
                  <p className="text-gray-400 mt-2">
                    Test any MCP server locally with HTTP or WebSocket
                    connections
                  </p>
                </div>

                {isQuickStartExpanded && (
                  <MotionDiv
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      {/* HTTP Connection Method */}
                      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                        <div className="text-blue-400 font-semibold mb-3 flex items-center gap-2">
                          ⚡ HTTP Connection (Modern)
                        </div>
                        <div className="space-y-3 text-xs">
                          <div>
                            <div className="text-gray-300 font-medium">
                              1. Start HTTP Server
                            </div>
                            <code className="block bg-black/30 p-2 rounded text-gray-300 mt-1">
                              npm run start:http
                            </code>
                            <div className="text-gray-400 mt-1">
                              Direct API access on port 3000-3006
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-300 font-medium">
                              2. Connect & Test
                            </div>
                            <div className="text-gray-400">
                              • Select &quot;HTTP&quot; mode in server details
                              <br />• No bridge required
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* WebSocket Connection Method */}
                      <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                        <div className="text-green-400 font-semibold mb-3 flex items-center gap-2">
                          🔌 WebSocket Connection (Legacy)
                        </div>
                        <div className="space-y-3 text-xs">
                          <div>
                            <div className="text-gray-300 font-medium">
                              1. Start Bridge
                            </div>
                            <code className="block bg-black/30 p-2 rounded text-gray-300 mt-1">
                              node bridges/mcp-bridge-admin.js
                            </code>
                            <div className="text-gray-400 mt-1">
                              Bridge server on WebSocket ports
                            </div>
                          </div>
                          <div>
                            <div className="text-gray-300 font-medium">
                              2. Connect & Test
                            </div>
                            <div className="text-gray-400">
                              • Select &quot;WebSocket&quot; mode in server
                              details
                              <br />• Compatible with existing setups
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                      <div className="bg-slate-800/40 rounded-xl p-4">
                        <div className="text-purple-400 font-semibold mb-2">
                          Navigate
                        </div>
                        <div className="text-gray-300 text-xs">
                          • Click any server card
                          <br />
                          • Go to &quot;Setup&quot; tab
                          <br />• Choose connection mode
                        </div>
                      </div>

                      <div className="bg-slate-800/40 rounded-xl p-4">
                        <div className="text-blue-400 font-semibold mb-2">
                          Connect
                        </div>
                        <div className="text-gray-300 text-xs">
                          • Copy endpoint from setup
                          <br />
                          • Click &quot;Connect to Server&quot;
                          <br />• Auto-detects connection type
                        </div>
                      </div>

                      <div className="bg-slate-800/40 rounded-xl p-4">
                        <div className="text-green-400 font-semibold mb-2">
                          Test Tools
                        </div>
                        <div className="text-gray-300 text-xs">
                          • Use &quot;Test Tools&quot; tab
                          <br />
                          • Select any tool
                          <br />• Execute with live data
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-amber-500/10 rounded-lg">
                      <div className="text-amber-400 font-medium text-sm mb-1">
                        💡 Pro Tip
                      </div>
                      <div className="text-gray-300 text-xs">
                        Each server runs on a different port. Choose the one
                        that matches your role: Admin (3004), DevOps (3003),
                        Developer (3002), or Business (3001).
                      </div>
                    </div>
                  </MotionDiv>
                )}
              </div>
            </MotionDiv>
          )}
        </div>
      </div>
    </section>
  );
}
