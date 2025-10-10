"use client";

import { motion } from "framer-motion";
import { Copy, Check, Package } from "lucide-react";
import { useState } from "react";
import type { MCPServer } from "@/types/community";

interface ServerInstallationProps {
  server: MCPServer;
}

export default function ServerInstallation({
  server,
}: ServerInstallationProps) {
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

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

  return (
    <motion.div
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

          {installSteps.map((step, index) => (
            <motion.div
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
                </div>
              </div>
            </motion.div>
          ))}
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
    </motion.div>
  );
}
