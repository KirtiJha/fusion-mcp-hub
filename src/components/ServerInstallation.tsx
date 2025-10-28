"use client";

import { MotionDiv } from "@/lib/motion";
import { Copy, Check, Package, Terminal, CheckCircle2, Cloud, HardDrive } from "lucide-react";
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
  const [copiedStep, setCopiedStep] = useState<number | null>(null);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  // Use server.setupInstructions if available, otherwise fall back to generic steps
  const installSteps =
    server.setupInstructions && server.setupInstructions.length > 0
      ? server.setupInstructions.map((step) => ({
          title: step.title,
          description: step.description,
          commands: step.code ? step.code.split("\n") : [],
        }))
      : [
          {
            title: "Install via npm",
            description:
              "Install the MCP server using your preferred package manager",
            commands: [
              `npm install ${server.id}`,
              `# or with yarn`,
              `yarn add ${server.id}`,
            ],
          },
          {
            title: "Configure MCP Client",
            description: "Add the server to your MCP client configuration",
            commands: [
              `{`,
              `  "mcpServers": {`,
              `    "${server.id}": {`,
              `      "command": "npx",`,
              `      "args": ["${server.id}"]`,
              `    }`,
              `  }`,
              `}`,
            ],
          },
          {
            title: "Environment Setup",
            description: "Set up required environment variables",
            commands: [
              `export SALESFORCE_USERNAME="your-username"`,
              `export SALESFORCE_PASSWORD="your-password"`,
              `export SALESFORCE_SECURITY_TOKEN="your-token"`,
            ],
          },
        ];

  const copyToClipboard = async (text: string, stepIndex: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStep(stepIndex);
      setTimeout(() => setCopiedStep(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const copyCommandToClipboard = async (text: string, commandType: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCommand(commandType);
      setTimeout(() => setCopiedCommand(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const isRemoteServer = server.hostingType === "remote";

  // Get the npm installation command from setupInstructions or construct a default one
  const npmInstallCommand = 
    server.setupInstructions && server.setupInstructions.length > 0 && server.setupInstructions[0].code
      ? server.setupInstructions[0].code
      : `npx -y @${server.author?.githubUsername || 'username'}/${server.id}@latest`;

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
              Follow these steps to install and configure the {server.name} MCP
              server.
            </p>
          </div>

          {/* Local Installation Section - Always show */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <HardDrive className="w-6 h-6 text-blue-400" />
              <h3 className="text-lg font-semibold text-white">
                Local Installation
              </h3>
            </div>

            <h4 className="text-sm font-semibold text-white mb-2">
              Install {server.name}
            </h4>
            <p className="text-white/70 text-sm mb-4">
              {server.setupInstructions && server.setupInstructions.length > 0 && server.setupInstructions[0].description
                ? server.setupInstructions[0].description
                : `Install ${server.name} using npm`}
            </p>

            <div className="relative mb-6">
              <pre className="bg-black/30 rounded-lg p-4 text-sm text-green-400 font-mono overflow-x-auto whitespace-pre-wrap break-words">
                {npmInstallCommand}
              </pre>
              <button
                onClick={() =>
                  copyCommandToClipboard(
                    npmInstallCommand,
                    "npm-install"
                  )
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

            <div className="border-t border-slate-700/50 pt-6 mt-6">
              <h4 className="text-sm font-semibold text-white mb-2">
                CLI Installation & Config
              </h4>
              <p className="text-white/70 text-sm mb-4">
                Install and run the server locally using the Fusion MCP CLI:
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
                to use the <code className="px-1 py-0.5 rounded bg-slate-900/60">fmcp</code> alias
              </p>
            </div>
            </div>
          </div>

          {/* Remote Installation Section - Only show for remote servers */}
          {isRemoteServer && server.httpEndpoint && (
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl border-2 border-green-500/20">
              <div className="flex items-center gap-3 mb-6">
                <Cloud className="w-6 h-6 text-green-400" />
                <h3 className="text-lg font-semibold text-white">
                  Remote Installation
                </h3>
              </div>

              <p className="text-white/70 text-sm mb-6">
                This server is hosted remotely. Connect via HTTP endpoint:
              </p>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-green-500/30 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-green-400" />
                    <span className="text-xs text-white/70 font-medium">
                      Remote Endpoint
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      copyCommandToClipboard(
                        server.httpEndpoint || "",
                        "remote-endpoint"
                      )
                    }
                    className="h-7 px-2"
                  >
                    {copiedCommand === "remote-endpoint" ? (
                      <CheckCircle2 className="w-3 h-3 text-green-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </Button>
                </div>
                <code className="text-xs text-green-400 font-mono break-all">
                  {server.httpEndpoint}
                </code>
              </div>

              <div className="border-t border-green-500/20 pt-6 mt-6">
                <h4 className="text-sm font-semibold text-white mb-2">
                  CLI Installation & Config
                </h4>
                <p className="text-white/70 text-sm mb-4">
                  Add remote server configuration to your MCP client:
                </p>

                <div className="relative">
                  <pre className="bg-black/30 rounded-lg p-4 text-sm text-green-400 font-mono overflow-x-auto whitespace-pre-wrap break-words">
{`"${server.id}": {
  "type": "http",
  "url": "${server.httpEndpoint}",
  "headers": {
    "${server.id.toUpperCase()}_API_KEY": "YOUR_API_KEY"
  }
}`}
                  </pre>
                  <button
                    onClick={() =>
                      copyCommandToClipboard(
                        `"${server.id}": {\n  "type": "http",\n  "url": "${server.httpEndpoint}",\n  "headers": {\n    "${server.id.toUpperCase()}_API_KEY": "YOUR_API_KEY"\n  }\n}`,
                        "remote-config"
                      )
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
              </div>

              <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 mt-4">
                <p className="text-xs text-green-400">
                  ✨ No local installation required! This server runs in the cloud.
                </p>
              </div>
            </div>
          )}

          {/* Custom Setup Instructions - if provided */}
          {installSteps.length > 0 && installSteps[0].title !== "Install via npm" && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white mt-8 mb-4">
                Additional Setup Steps
              </h3>
              {installSteps.map((step, index) => (
                <MotionDiv
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-white mb-2">
                        {step.title}
                      </h3>
                      <p className="text-white/70 text-sm mb-4">
                        {step.description}
                      </p>

                      {step.commands.length > 0 && (
                        <div className="relative">
                          <pre className="bg-black/30 rounded-lg p-4 text-sm text-white/80 font-mono overflow-x-auto whitespace-pre-wrap break-words">
                            {step.commands.join("\n")}
                          </pre>
                          <button
                            onClick={() =>
                              copyToClipboard(step.commands.join("\n"), index)
                            }
                            className="absolute top-3 right-3 p-2 bg-gradient-to-r from-slate-700/80 to-slate-600/80 hover:from-slate-600/90 hover:to-slate-500/90 rounded-xl transition-all shadow-lg backdrop-blur-sm"
                            title="Copy to clipboard"
                          >
                            {copiedStep === index ? (
                              <Check className="w-4 h-4 text-green-400" />
                            ) : (
                              <Copy className="w-4 h-4 text-white/60" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </MotionDiv>
              ))}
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
                <span className="text-white/60">Node.js</span>
                <span className="text-white">≥ 16.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">npm</span>
                <span className="text-white">≥ 7.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">MCP Client</span>
                <span className="text-white">Any</span>
              </div>
            </div>
          </div>

          {/* Quick Start - Hidden for now */}
          {/* <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/20 to-blue-500/20 backdrop-blur-sm shadow-lg">
            <h3 className="font-semibold text-white mb-2 flex items-center gap-2">
              <Terminal className="w-5 h-5" />
              Quick Start
            </h3>
            <p className="text-white/70 text-sm mb-4">
              Get up and running in under a minute
            </p>
            <div className="bg-black/20 rounded-lg p-3 font-mono text-sm text-white/80">
              npx {server.id}
            </div>
          </div> */}

          {/* Support */}
          <div className="p-8 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl">
            <h3 className="font-semibold text-white mb-6">Need Help?</h3>
            <div className="space-y-4 text-sm">
              <a href="#" className="block text-blue-400 hover:text-blue-300">
                📖 View Documentation
              </a>
              <a href="#" className="block text-blue-400 hover:text-blue-300">
                💬 Join Community
              </a>
              <a href="#" className="block text-blue-400 hover:text-blue-300">
                🐛 Report Issues
              </a>
            </div>
          </div>
        </div>
      </div>
    </MotionDiv>
  );
}
