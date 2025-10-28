"use client";

import { MotionDiv } from "@/lib/motion";
import {
  Copy,
  Check,
  Package,
  Terminal,
  CheckCircle2,
  Cloud,
  HardDrive,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import type { MCPServer } from "@/types/community";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ServerInstallationProps {
  server: MCPServer;
}

export default function ServerInstallation({
  server,
}: ServerInstallationProps) {
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  const copyCommandToClipboard = async (text: string, commandType: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCommand(commandType);
      setTimeout(() => setCopiedCommand(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // Remote servers show both local and remote sections
  // Local servers show only local section
  const showLocalSection = server.hostingType === "local" || server.hostingType === "remote";
  const showRemoteSection = server.hostingType === "remote";

  // Get the npm installation command from setupInstructions
  const npmInstallCommand =
    server.setupInstructions &&
    server.setupInstructions.length > 0 &&
    server.setupInstructions[0].code
      ? server.setupInstructions[0].code
      : `npx -y @${server.author?.githubUsername || "username"}/${server.id}@latest`;

  // Extract configuration JSONs
  const localConfigJson = server.configurationJson?.local?.configJson || "";
  const remoteConfigJson = server.configurationJson?.remote?.configJson || "";
  const localPrerequisites = server.configurationJson?.local?.prerequisites || "";
  const remotePrerequisites = server.configurationJson?.remote?.prerequisites || "";
  const localNotes = server.configurationJson?.local?.notes || "";
  const remoteNotes = server.configurationJson?.remote?.notes || "";

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto px-6 py-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Installation Steps */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-white mb-2">
              Installation Guide
            </h2>
            <p className="text-white/70">
              Follow these steps to install and configure the {server.name} MCP server.
            </p>
          </div>

          {/* Local Installation Section */}
          {showLocalSection && (
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <HardDrive className="w-6 h-6 text-blue-400" />
                <h3 className="text-lg font-semibold text-white">
                  Local Installation
                </h3>
              </div>

              {/* Prerequisites */}
              {localPrerequisites && (
                <div className="mb-6 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-blue-300 mb-2">
                        Prerequisites
                      </h4>
                      <p className="text-sm text-white/80 whitespace-pre-wrap">
                        {localPrerequisites}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 1: Install */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-white mb-2">
                  1. Install {server.name}
                </h4>
                <p className="text-white/70 text-sm mb-4">
                  {server.setupInstructions && server.setupInstructions.length > 0
                    ? server.setupInstructions[0].description
                    : `Install ${server.name} using npm`}
                </p>

                <div className="relative">
                  <pre className="bg-black/30 rounded-lg p-4 text-sm text-green-400 font-mono overflow-x-auto whitespace-pre-wrap break-words">
                    {npmInstallCommand}
                  </pre>
                  <button
                    onClick={() =>
                      copyCommandToClipboard(npmInstallCommand, "npm-install")
                    }
                    className="absolute top-3 right-3 p-2 bg-gradient-to-r from-slate-700/80 to-slate-600/80 hover:from-slate-600/90 hover:to-slate-500/90 rounded-xl transition-all shadow-lg backdrop-blur-sm"
                    title="Copy to clipboard"
                  >
                    {copiedCommand === "npm-install" ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-white/60" />
                    )}
                  </button>
                </div>
              </div>

              {/* Step 2: Configuration */}
              {localConfigJson && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-white mb-2">
                    2. Configuration
                  </h4>
                  <p className="text-white/70 text-sm mb-4">
                    Add the following configuration to your MCP client config file
                  </p>

                  <div className="relative">
                    <pre className="bg-black/30 rounded-lg p-4 text-sm text-green-400 font-mono overflow-x-auto whitespace-pre-wrap break-words">
                      {localConfigJson}
                    </pre>
                    <button
                      onClick={() =>
                        copyCommandToClipboard(localConfigJson, "local-config")
                      }
                      className="absolute top-3 right-3 p-2 bg-gradient-to-r from-slate-700/80 to-slate-600/80 hover:from-slate-600/90 hover:to-slate-500/90 rounded-xl transition-all shadow-lg backdrop-blur-sm"
                      title="Copy to clipboard"
                    >
                      {copiedCommand === "local-config" ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white/60" />
                      )}
                    </button>
                  </div>

                  {localNotes && (
                    <div className="mt-3 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <p className="text-xs text-yellow-300 whitespace-pre-wrap">
                        {localNotes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: CLI Installation & Config */}
              <div className="border-t border-slate-700/50 pt-6 mt-6">
                <h4 className="text-sm font-semibold text-white mb-2">
                  3. CLI Installation & Config
                </h4>
                <p className="text-white/70 text-sm mb-4">
                  Use Fusion MCP CLI to easily configure this server:
                </p>

                {/* CLI Installation Tabs */}
                <Tabs defaultValue="claude" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 bg-slate-800/50">
                    <TabsTrigger value="claude">Claude Desktop</TabsTrigger>
                    <TabsTrigger value="bob">IBM Bob IDE</TabsTrigger>
                    <TabsTrigger value="copilot">GitHub Copilot</TabsTrigger>
                  </TabsList>

                  <TabsContent value="claude" className="space-y-3 mt-4">
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Terminal className="w-4 h-4 text-blue-400" />
                          <span className="text-xs text-white/70 font-medium">
                            Add to Claude Desktop
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            copyCommandToClipboard(
                              `fmcp config add ${server.id} --tool claude`,
                              "claude"
                            )
                          }
                          className="h-7 px-2"
                        >
                          {copiedCommand === "claude" ? (
                            <CheckCircle2 className="w-3 h-3 text-green-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </Button>
                      </div>
                      <code className="text-xs text-green-400 font-mono break-all">
                        fmcp config add {server.id} --tool claude
                      </code>
                    </div>
                    <p className="text-xs text-white/50">
                      Config: ~/Library/Application Support/Claude/claude_desktop_config.json
                    </p>
                  </TabsContent>

                  <TabsContent value="bob" className="space-y-3 mt-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-white/70 mb-2">Global:</p>
                        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Terminal className="w-4 h-4 text-blue-400" />
                              <span className="text-xs text-white/70 font-medium">
                                Add to Bob IDE (Global)
                              </span>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                copyCommandToClipboard(
                                  `fmcp config add ${server.id} --tool bob`,
                                  "bob-global"
                                )
                              }
                              className="h-7 px-2"
                            >
                              {copiedCommand === "bob-global" ? (
                                <CheckCircle2 className="w-3 h-3 text-green-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                          <code className="text-xs text-green-400 font-mono break-all">
                            fmcp config add {server.id} --tool bob
                          </code>
                        </div>
                        <p className="text-xs text-white/50 mt-2">
                          Config: ~/Library/Application Support/Bob-IDE/User/globalStorage/ibm.bob-code/settings/mcp_settings.json
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-white/70 mb-2">Project:</p>
                        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Terminal className="w-4 h-4 text-blue-400" />
                              <span className="text-xs text-white/70 font-medium">
                                Add to Bob IDE (Project)
                              </span>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                copyCommandToClipboard(
                                  `fmcp config add ${server.id} --tool bob --project`,
                                  "bob-project"
                                )
                              }
                              className="h-7 px-2"
                            >
                              {copiedCommand === "bob-project" ? (
                                <CheckCircle2 className="w-3 h-3 text-green-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                          <code className="text-xs text-green-400 font-mono break-all">
                            fmcp config add {server.id} --tool bob --project
                          </code>
                        </div>
                        <p className="text-xs text-white/50 mt-2">
                          Config: &lt;project&gt;/.Bob/mcp.json
                        </p>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="copilot" className="space-y-3 mt-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-white/70 mb-2">User-wide:</p>
                        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Terminal className="w-4 h-4 text-blue-400" />
                              <span className="text-xs text-white/70 font-medium">
                                Add to Copilot (User-wide)
                              </span>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                copyCommandToClipboard(
                                  `fmcp config add ${server.id} --tool copilot`,
                                  "copilot-user"
                                )
                              }
                              className="h-7 px-2"
                            >
                              {copiedCommand === "copilot-user" ? (
                                <CheckCircle2 className="w-3 h-3 text-green-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                          <code className="text-xs text-green-400 font-mono break-all">
                            fmcp config add {server.id} --tool copilot
                          </code>
                        </div>
                        <p className="text-xs text-white/50 mt-2">
                          Config: ~/.config/Code/User/settings.json
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-white/70 mb-2">Project:</p>
                        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Terminal className="w-4 h-4 text-blue-400" />
                              <span className="text-xs text-white/70 font-medium">
                                Add to Copilot (Project)
                              </span>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                copyCommandToClipboard(
                                  `fmcp config add ${server.id} --tool copilot --project`,
                                  "copilot-project"
                                )
                              }
                              className="h-7 px-2"
                            >
                              {copiedCommand === "copilot-project" ? (
                                <CheckCircle2 className="w-3 h-3 text-green-400" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                          <code className="text-xs text-green-400 font-mono break-all">
                            fmcp config add {server.id} --tool copilot --project
                          </code>
                        </div>
                        <p className="text-xs text-white/50 mt-2">
                          Config: &lt;project&gt;/.vscode/mcp.json
                        </p>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 mt-4">
                  <p className="text-xs text-blue-400">
                    💡 Tip: Install Fusion MCP CLI globally with{" "}
                    <code className="px-1 py-0.5 rounded bg-slate-900/60">
                      npm install -g fusion-mcp-cli
                    </code>{" "}
                    to use the{" "}
                    <code className="px-1 py-0.5 rounded bg-slate-900/60">fmcp</code>{" "}
                    alias
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Remote Installation Section */}
          {showRemoteSection && (remoteConfigJson || server.httpEndpoint) && (
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl border-2 border-green-500/20">
              <div className="flex items-center gap-3 mb-6">
                <Cloud className="w-6 h-6 text-green-400" />
                <h3 className="text-lg font-semibold text-white">
                  Remote Installation
                </h3>
              </div>

              <p className="text-white/70 text-sm mb-6">
                This server is hosted remotely. No local installation required!
              </p>

              {/* Prerequisites */}
              {remotePrerequisites && (
                <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-green-300 mb-2">
                        Prerequisites
                      </h4>
                      <p className="text-sm text-white/80 whitespace-pre-wrap">
                        {remotePrerequisites}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 1: Configuration */}
              {remoteConfigJson && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-white mb-2">
                    1. Configuration
                  </h4>
                  <p className="text-white/70 text-sm mb-4">
                    Add the following configuration to your MCP client config file
                  </p>

                  <div className="relative">
                    <pre className="bg-black/30 rounded-lg p-4 text-sm text-green-400 font-mono overflow-x-auto whitespace-pre-wrap break-words">
                      {remoteConfigJson}
                    </pre>
                    <button
                      onClick={() =>
                        copyCommandToClipboard(remoteConfigJson, "remote-config")
                      }
                      className="absolute top-3 right-3 p-2 bg-gradient-to-r from-slate-700/80 to-slate-600/80 hover:from-slate-600/90 hover:to-slate-500/90 rounded-xl transition-all shadow-lg backdrop-blur-sm"
                      title="Copy to clipboard"
                    >
                      {copiedCommand === "remote-config" ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white/60" />
                      )}
                    </button>
                  </div>

                  {remoteNotes && (
                    <div className="mt-3 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <p className="text-xs text-yellow-300 whitespace-pre-wrap">
                        {remoteNotes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Step 2: CLI Configuration */}
              <div className="border-t border-green-500/20 pt-6 mt-6">
                <h4 className="text-sm font-semibold text-white mb-2">
                  2. CLI Configuration
                </h4>
                <p className="text-white/70 text-sm mb-4">
                  Use Fusion MCP CLI to configure the remote server:
                </p>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-green-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-green-400" />
                      <span className="text-xs text-white/70 font-medium">
                        Add Remote Server
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        copyCommandToClipboard(
                          `fmcp config add ${server.id} --remote --tool claude`,
                          "remote-cli"
                        )
                      }
                      className="h-7 px-2"
                    >
                      {copiedCommand === "remote-cli" ? (
                        <CheckCircle2 className="w-3 h-3 text-green-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </Button>
                  </div>
                  <code className="text-xs text-green-400 font-mono break-all">
                    fmcp config add {server.id} --remote --tool claude
                  </code>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 mt-4">
                <p className="text-xs text-green-400">
                  ✨ No local installation required! This server runs in the cloud.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Requirements */}
          <div className="p-8 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl">
            <h3 className="font-semibold text-white mb-6 flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-400" />
              Requirements
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-white/70">Node.js</span>
                <span className="text-white">v18+</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">npm/yarn</span>
                <span className="text-white">Latest</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Platform</span>
                <span className="text-white">Cross-platform</span>
              </div>
            </div>
          </div>

          {/* Support */}
          <div className="p-8 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl">
            <h3 className="font-semibold text-white mb-6">Need Help?</h3>
            <div className="space-y-4 text-sm">
              <a
                href={server.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-blue-400 hover:text-blue-300"
              >
                📖 View Documentation
              </a>
              <a
                href={`${server.githubUrl}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-blue-400 hover:text-blue-300"
              >
                🐛 Report Issues
              </a>
              <a
                href={`${server.githubUrl}/discussions`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-blue-400 hover:text-blue-300"
              >
                💬 Join Community
              </a>
            </div>
          </div>
        </div>
      </div>
    </MotionDiv>
  );
}
