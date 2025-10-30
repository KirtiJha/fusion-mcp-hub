"use client";

import { useState } from "react";
import { MotionDiv } from "@/lib/motion";
import {
  Zap,
  Network,
  Settings,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";

export default function ProxyDocsPage() {
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCommand(id);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      <Navigation />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-4">
            <Network className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-400 font-medium">
              Fusion MCP Proxy
            </span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">
            Local Server Testing with WebSocket Proxy
          </h1>
          <p className="text-lg text-slate-300">
            Connect browser-based playgrounds to your local stdio-based MCP
            servers using the Fusion MCP Proxy.
          </p>
        </MotionDiv>

        {/* Why You Need This */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
              <Zap className="w-6 h-6 text-yellow-400" />
              Why Do You Need This?
            </h2>
            <div className="space-y-4 text-slate-300">
              <p>
                Many MCP servers use <strong className="text-white">stdio transport</strong> 
                (spawning a process with stdin/stdout communication). Browsers cannot spawn 
                processes due to security restrictions.
              </p>
              <p className="text-lg text-white font-medium">The proxy solves this by:</p>
              <ul className="space-y-2">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Running on your <strong className="text-white">local machine</strong> with full process spawning capabilities</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Spawning MCP server processes using stdio transport</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Exposing a <strong className="text-blue-400">WebSocket interface</strong> at ws://localhost:8080</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                  <span>Enabling testing of local servers from <strong className="text-purple-400">deployed web apps</strong></span>
                </li>
              </ul>
            </div>
          </div>
        </MotionDiv>

        {/* Installation */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Installation</h2>
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
            <p className="text-slate-300 mb-4">
              Install the proxy globally using npm:
            </p>
            <div className="relative bg-slate-900 border border-slate-700 rounded-lg p-4">
              <code className="text-green-400 font-mono text-sm">
                npm install -g fusion-mcp-proxy
              </code>
              <button
                onClick={() =>
                  copyToClipboard("npm install -g fusion-mcp-proxy", "install")
                }
                className="absolute right-2 top-2 p-2 hover:bg-slate-800 rounded transition-colors"
              >
                {copiedCommand === "install" ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400" />
                )}
              </button>
            </div>
            <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <p className="text-sm text-blue-200">
                <strong className="text-blue-400">📦 Package:</strong>{" "}
                <a
                  href="https://www.npmjs.com/package/fusion-mcp-proxy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-blue-300"
                >
                  fusion-mcp-proxy
                </a>{" "}
                on NPM
              </p>
            </div>
          </div>
        </MotionDiv>

        {/* Quick Start */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Quick Start</h2>
          <div className="grid gap-4">
            {/* Step 1 */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-blue-500/20 text-blue-400 rounded-lg flex items-center justify-center font-bold">
                  1
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Start the Proxy Server
                </h3>
              </div>
              <p className="text-slate-300 mb-4">
                Choose your MCP client type to automatically load the correct config:
              </p>
              <div className="space-y-3">
                <div className="relative bg-slate-900 border border-slate-700 rounded-lg p-4">
                  <div className="text-xs text-slate-400 mb-2">Claude Desktop:</div>
                  <code className="text-green-400 font-mono text-sm">
                    fusion-mcp-proxy start --client claude
                  </code>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        "fusion-mcp-proxy start --client claude",
                        "claude"
                      )
                    }
                    className="absolute right-2 top-2 p-2 hover:bg-slate-800 rounded transition-colors"
                  >
                    {copiedCommand === "claude" ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>
                <div className="relative bg-slate-900 border border-slate-700 rounded-lg p-4">
                  <div className="text-xs text-slate-400 mb-2">IBM Bob IDE:</div>
                  <code className="text-purple-400 font-mono text-sm">
                    fusion-mcp-proxy start --client bob
                  </code>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        "fusion-mcp-proxy start --client bob",
                        "bob"
                      )
                    }
                    className="absolute right-2 top-2 p-2 hover:bg-slate-800 rounded transition-colors"
                  >
                    {copiedCommand === "bob" ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>
                <div className="relative bg-slate-900 border border-slate-700 rounded-lg p-4">
                  <div className="text-xs text-slate-400 mb-2">GitHub Copilot Chat:</div>
                  <code className="text-blue-400 font-mono text-sm">
                    fusion-mcp-proxy start --client copilot
                  </code>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        "fusion-mcp-proxy start --client copilot",
                        "copilot"
                      )
                    }
                    className="absolute right-2 top-2 p-2 hover:bg-slate-800 rounded transition-colors"
                  >
                    {copiedCommand === "copilot" ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>
                <div className="relative bg-slate-900 border border-slate-700 rounded-lg p-4">
                  <div className="text-xs text-slate-400 mb-2">Auto-detect (tries all):</div>
                  <code className="text-yellow-400 font-mono text-sm">
                    fusion-mcp-proxy start
                  </code>
                  <button
                    onClick={() =>
                      copyToClipboard("fusion-mcp-proxy start", "auto")
                    }
                    className="absolute right-2 top-2 p-2 hover:bg-slate-800 rounded transition-colors"
                  >
                    {copiedCommand === "auto" ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-purple-500/20 text-purple-400 rounded-lg flex items-center justify-center font-bold">
                  2
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Open the Playground
                </h3>
              </div>
              <p className="text-slate-300 mb-4">
                Navigate to the Fusion MCP Hub playground:
              </p>
              <Link href="/playground">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Playground
                </Button>
              </Link>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-green-500/20 text-green-400 rounded-lg flex items-center justify-center font-bold">
                  3
                </div>
                <h3 className="text-lg font-semibold text-white">
                  Add a Local Server
                </h3>
              </div>
              <p className="text-slate-300 mb-4">
                In the playground, add a local MCP server that uses stdio
                transport. The browser will connect to{" "}
                <code className="bg-slate-700 px-2 py-1 rounded text-blue-400">
                  ws://localhost:8080
                </code>{" "}
                and the proxy will handle the rest!
              </p>
            </div>
          </div>
        </MotionDiv>

        {/* Configuration Files */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <Settings className="w-6 h-6 text-blue-400" />
            Configuration File Locations
          </h2>
          <div className="space-y-4">
            {/* Claude */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-sm">
                  Claude
                </span>
                Claude Desktop
              </h3>
              <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 font-mono">
                ~/Library/Application Support/Claude/claude_desktop_config.json
              </code>
            </div>

            {/* Bob */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-sm">
                  Bob
                </span>
                IBM Bob IDE
              </h3>
              <div className="space-y-2">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Global:</div>
                  <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 font-mono break-all">
                    ~/Library/Application Support/Bob-IDE/User/globalStorage/ibm.bob-code/settings/mcp_settings.json
                  </code>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Project:</div>
                  <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 font-mono">
                    &lt;project-root&gt;/.Bob/mcp.json
                  </code>
                </div>
              </div>
            </div>

            {/* Copilot */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm">
                  Copilot
                </span>
                GitHub Copilot Chat
              </h3>
              <div className="space-y-2">
                <div>
                  <div className="text-xs text-slate-400 mb-1">User:</div>
                  <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 font-mono">
                    ~/Library/Application Support/Code/User/mcp.json
                  </code>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Project:</div>
                  <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 font-mono">
                    &lt;project-root&gt;/.vscode/mcp.json
                  </code>
                </div>
              </div>
            </div>

            {/* Custom */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-sm">
                  Custom
                </span>
                Custom Config Path
              </h3>
              <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-300 font-mono">
                fusion-mcp-proxy start --config /path/to/mcp.json
              </code>
            </div>
          </div>
        </MotionDiv>

        {/* How It Works */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">How It Works</h2>
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
            <pre className="text-sm text-slate-300 overflow-x-auto font-mono">
{`┌──────────────────────────────────────────────────┐
│ Browser (Deployed Web App on Vercel/Cirrus)     │
│                                                   │
│  [Playground UI]                                 │
│         │                                         │
│         │ WebSocket (ws://localhost:8080)        │
│         ▼                                         │
└──────────────────────────────────────────────────┘
         │
         │
┌────────▼──────────────────────────────────────────┐
│ Your Local Machine                                │
│                                                    │
│  [Fusion MCP Proxy]                               │
│         │                                          │
│         │ Spawns process & uses stdio             │
│         ▼                                          │
│  [Local MCP Server Process]                       │
│    - Reads from stdin                             │
│    - Writes to stdout                             │
│    - Executes tools                               │
│                                                    │
└───────────────────────────────────────────────────┘`}
            </pre>
          </div>
        </MotionDiv>

        {/* Advanced Options */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Advanced Options</h2>
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Option
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">
                    Default
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                <tr>
                  <td className="px-6 py-4 text-sm font-mono text-blue-400">
                    -p, --port
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    WebSocket server port
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">8080</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-mono text-blue-400">
                    -h, --host
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    Host to bind to
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">
                    localhost
                  </td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-mono text-blue-400">
                    -c, --client
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    MCP client type: claude, bob, copilot, or custom
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">custom</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-mono text-blue-400">
                    --config
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    Custom config file path (overrides --client)
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">None</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-mono text-blue-400">
                    --token
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    Authentication token (optional)
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">None</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm font-mono text-blue-400">
                    --log-level
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-300">
                    Log level (error, warn, info, debug)
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">info</td>
                </tr>
              </tbody>
            </table>
          </div>
        </MotionDiv>

        {/* Troubleshooting */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-yellow-400" />
            Troubleshooting
          </h2>
          <div className="space-y-4">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-2">
                Config file not found
              </h3>
              <p className="text-slate-300 mb-3">
                If the proxy can&apos;t find your config file, try specifying the
                exact path:
              </p>
              <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-green-400 font-mono">
                fusion-mcp-proxy start --config ~/path/to/mcp.json
              </code>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-2">
                Port already in use
              </h3>
              <p className="text-slate-300 mb-3">
                If port 8080 is already in use, specify a different port:
              </p>
              <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-green-400 font-mono">
                fusion-mcp-proxy start --port 9000
              </code>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-2">
                Enable debug logging
              </h3>
              <p className="text-slate-300 mb-3">
                For detailed troubleshooting information:
              </p>
              <code className="block bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-green-400 font-mono">
                fusion-mcp-proxy start --log-level debug
              </code>
            </div>
          </div>
        </MotionDiv>

        {/* Links */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex gap-4"
        >
          <Link href="/playground">
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              Try in Playground
            </Button>
          </Link>
          <a
            href="https://github.ibm.com/BPManagementTools/fusion-mcp-proxy"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="outline"
              className="border-slate-600 hover:bg-slate-800"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View on GitHub
            </Button>
          </a>
          <a
            href="https://www.npmjs.com/package/fusion-mcp-proxy"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              variant="outline"
              className="border-slate-600 hover:bg-slate-800"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              View on NPM
            </Button>
          </a>
        </MotionDiv>
      </div>

      <Footer />
    </div>
  );
}
