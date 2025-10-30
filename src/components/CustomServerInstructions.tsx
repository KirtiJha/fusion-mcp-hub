"use client";

import Link from "next/link";
import { Wrench, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function CustomServerInstructions() {
  return (
    <section className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem
            value="custom-server-guide"
            className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-2xl backdrop-blur-sm overflow-hidden"
          >
            <AccordionTrigger className="px-8 py-6 hover:no-underline [&[data-state=open]]:border-b [&[data-state=open]]:border-blue-500/20">
              <div className="flex items-center gap-4 text-left w-full">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                    <Wrench className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                    How to Use Your Custom Servers
                    <span className="text-xs font-normal text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded-full">
                      Quick Guide
                    </span>
                  </h2>
                  <p className="text-sm text-slate-400 font-normal">
                    Click to expand step-by-step instructions for downloading,
                    installing, and using your custom servers
                  </p>
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="px-8 pb-8 pt-6">
              <div className="space-y-8">
                <div>
                  <p className="text-slate-300 mb-6">
                    Manage your custom servers using either the{" "}
                    <strong className="text-white">Web UI</strong> or the{" "}
                    <strong className="text-blue-400">
                      Command Line Interface (CLI)
                    </strong>{" "}
                    for enhanced developer workflow.
                  </p>
                  
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 mb-6">
                    <p className="text-sm text-blue-200">
                      <strong className="text-blue-400">📝 Important:</strong> The CLI supports both <strong>custom servers</strong> (full development workflow) and <strong>community servers</strong> (installation and configuration). Use custom server commands for your own servers, and community commands for pre-built integrations.
                    </p>
                  </div>

                  {/* Two methods tabs/sections */}
                  <div className="space-y-6">
                    {/* Method 1: Web UI */}
                    <div className="border border-slate-700 rounded-xl p-6 bg-slate-800/30">
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-sm">
                          Web UI
                        </span>
                        Manual Download & Setup
                      </h3>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-6 h-6 bg-blue-500/20 text-blue-400 rounded flex items-center justify-center text-xs font-bold">
                              1
                            </div>
                            <h4 className="text-white font-medium text-sm">
                              Download
                            </h4>
                          </div>
                          <p className="text-xs text-slate-400">
                            Click{" "}
                            <strong className="text-white">Download</strong>{" "}
                            button to get the ZIP package
                          </p>
                        </div>
                        <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-6 h-6 bg-purple-500/20 text-purple-400 rounded flex items-center justify-center text-xs font-bold">
                              2
                            </div>
                            <h4 className="text-white font-medium text-sm">
                              Install
                            </h4>
                          </div>
                          <p className="text-xs text-slate-400">
                            Extract, run{" "}
                            <code className="bg-slate-800 px-1 rounded text-blue-400">
                              npm install
                            </code>{" "}
                            and{" "}
                            <code className="bg-slate-800 px-1 rounded text-green-400">
                              npm start
                            </code>
                          </p>
                        </div>
                        <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-6 h-6 bg-green-500/20 text-green-400 rounded flex items-center justify-center text-xs font-bold">
                              3
                            </div>
                            <h4 className="text-white font-medium text-sm">
                              Configure
                            </h4>
                          </div>
                          <p className="text-xs text-slate-400">
                            Add to Claude Desktop config and start using
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Method 2: CLI */}
                    <div className="border-2 border-blue-500/30 rounded-xl p-6 bg-gradient-to-br from-blue-500/5 to-purple-500/5">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-sm font-mono">
                              fmcp
                            </span>
                            Command Line Interface
                            <span className="px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full text-xs">
                              Recommended
                            </span>
                          </h3>
                          <p className="text-sm text-slate-400">
                            Professional workflow with version control,
                            automated updates, and local editing
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {/* Quick Start */}
                        <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                          <h4 className="text-white font-medium mb-3 flex items-center gap-2">
                            <span className="text-blue-400">⚡</span> Quick
                            Start
                          </h4>
                          <div className="space-y-2">
                            <div className="flex items-start gap-3">
                              <span className="text-slate-500 text-sm font-mono mt-0.5">
                                1.
                              </span>
                              <div className="flex-1">
                                <p className="text-sm text-slate-300 mb-1">
                                  Generate API token in Settings
                                </p>
                                <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-blue-400 border border-slate-700">
                                  Settings → API Tokens → Generate Token
                                </code>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="text-slate-500 text-sm font-mono mt-0.5">
                                2.
                              </span>
                              <div className="flex-1">
                                <p className="text-sm text-slate-300 mb-1">
                                  Authenticate CLI
                                </p>
                                <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-green-400 border border-slate-700">
                                  fmcp auth login
                                </code>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="text-slate-500 text-sm font-mono mt-0.5">
                                3.
                              </span>
                              <div className="flex-1">
                                <p className="text-sm text-slate-300 mb-1">
                                  Pull server to local
                                </p>
                                <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-purple-400 border border-slate-700">
                                  fmcp server pull &lt;server-id&gt;
                                </code>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Key Features */}
                        <div className="grid md:grid-cols-3 gap-3">
                          <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                            <div className="text-blue-400 text-xs font-semibold mb-1">
                              Version Control
                            </div>
                            <p className="text-xs text-slate-400">
                              Automatic version bumping with{" "}
                              <code className="text-blue-400">--major</code>,{" "}
                              <code className="text-purple-400">--minor</code>,{" "}
                              <code className="text-green-400">--patch</code>
                            </p>
                          </div>
                          <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                            <div className="text-purple-400 text-xs font-semibold mb-1">
                              Local Development
                            </div>
                            <p className="text-xs text-slate-400">
                              Edit locally with your IDE, push changes instantly
                            </p>
                          </div>
                          <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                            <div className="text-green-400 text-xs font-semibold mb-1">
                              History & Rollback
                            </div>
                            <p className="text-xs text-slate-400">
                              View full change history and rollback anytime
                            </p>
                          </div>
                        </div>

                        {/* Common Commands */}
                        <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                          <h4 className="text-white font-medium mb-3 text-sm">
                            Common Commands
                          </h4>
                          <div className="space-y-2 text-xs">
                            <div className="flex items-center gap-3">
                              <code className="text-blue-400 font-mono w-32">
                                fmcp server list
                              </code>
                              <span className="text-slate-400">
                                List all servers
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <code className="text-purple-400 font-mono w-32">
                                fmcp server push
                              </code>
                              <span className="text-slate-400">
                                Upload local changes
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <code className="text-green-400 font-mono w-32">
                                fmcp server status
                              </code>
                              <span className="text-slate-400">
                                Check sync status
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <code className="text-orange-400 font-mono w-32">
                                fmcp server history
                              </code>
                              <span className="text-slate-400">
                                View change history
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* CTA */}
                        <div className="flex items-center justify-between bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-lg p-3">
                          <span className="text-sm text-slate-300">
                            <strong className="text-white">New to CLI?</strong>{" "}
                            Check out the complete guide
                          </span>
                          <Link
                            href="/docs"
                            className="text-sm bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-4 py-1.5 rounded-lg transition-colors border border-blue-500/30"
                          >
                            View Docs →
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Method 3: Local Server Proxy */}
                    <div className="border-2 border-purple-500/30 rounded-xl p-6 bg-gradient-to-br from-purple-500/5 to-pink-500/5">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                            <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-sm font-mono">
                              proxy
                            </span>
                            Local Server Testing
                            <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded-full text-xs">
                              Beta
                            </span>
                          </h3>
                          <p className="text-sm text-slate-400">
                            Test local stdio-based MCP servers from your browser using WebSocket proxy
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {/* Quick Start */}
                        <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                          <h4 className="text-white font-medium mb-3 flex items-center gap-2">
                            <span className="text-purple-400">⚡</span> Quick Start
                          </h4>
                          <div className="space-y-2">
                            <div className="flex items-start gap-3">
                              <span className="text-slate-500 text-sm font-mono mt-0.5">1.</span>
                              <div className="flex-1">
                                <p className="text-sm text-slate-300 mb-1">Install proxy globally</p>
                                <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-blue-400 border border-slate-700">
                                  npm install -g fusion-mcp-proxy
                                </code>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="text-slate-500 text-sm font-mono mt-0.5">2.</span>
                              <div className="flex-1">
                                <p className="text-sm text-slate-300 mb-1">Start proxy with your client config</p>
                                <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-green-400 border border-slate-700">
                                  fmcp-proxy start --client claude
                                </code>
                                <p className="text-xs text-slate-500 mt-1">
                                  Supports: <code className="text-blue-400">claude</code>, <code className="text-purple-400">bob</code>, <code className="text-green-400">copilot</code>
                                </p>
                              </div>
                            </div>
                            <div className="flex items-start gap-3">
                              <span className="text-slate-500 text-sm font-mono mt-0.5">3.</span>
                              <div className="flex-1">
                                <p className="text-sm text-slate-300 mb-1">Use in playground at ws://localhost:8080</p>
                                <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-purple-400 border border-slate-700">
                                  Playground → Add Local Server → Test
                                </code>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Supported Clients */}
                        <div className="grid md:grid-cols-3 gap-3">
                          <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                            <div className="text-blue-400 text-xs font-semibold mb-1">Claude Desktop</div>
                            <p className="text-xs text-slate-400 font-mono">
                              --client claude
                            </p>
                          </div>
                          <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                            <div className="text-purple-400 text-xs font-semibold mb-1">IBM Bob IDE</div>
                            <p className="text-xs text-slate-400 font-mono">
                              --client bob
                            </p>
                          </div>
                          <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                            <div className="text-green-400 text-xs font-semibold mb-1">GitHub Copilot</div>
                            <p className="text-xs text-slate-400 font-mono">
                              --client copilot
                            </p>
                          </div>
                        </div>

                        {/* CTA */}
                        <div className="flex items-center justify-between bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-lg p-3">
                          <span className="text-sm text-slate-300">
                            <strong className="text-white">Learn more</strong> about proxy setup and configuration
                          </span>
                          <Link
                            href="/docs/proxy"
                            className="text-sm bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 px-4 py-1.5 rounded-lg transition-colors border border-purple-500/30"
                          >
                            Proxy Docs →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex items-center gap-4 pt-4 border-t border-slate-700/50">
                  <Link href="/custom-server">
                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your Custom Server
                    </Button>
                  </Link>
                  <Link
                    href="/settings"
                    className="text-sm text-blue-400 hover:text-blue-300 underline"
                  >
                    Generate API Token for CLI →
                  </Link>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
