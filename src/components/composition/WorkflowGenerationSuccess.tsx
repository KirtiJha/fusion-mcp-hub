"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Download,
  ExternalLink,
  Copy,
  FileCode,
  Server,
  Terminal,
  BookOpen,
} from "lucide-react";
import { useState } from "react";

interface WorkflowGenerationSuccessProps {
  serverId: string;
  serverName: string;
  downloadUrl: string;
  mcpConfig: Record<string, unknown>;
  metadata: {
    totalTools: number;
    totalServers: number;
    complexity: string;
    estimatedTime: string;
  };
  onDownload: () => void;
  onCreateAnother: () => void;
}

export function WorkflowGenerationSuccess({
  serverId,
  serverName,
  // downloadUrl, // Not directly used - handled by onDownload callback
  mcpConfig,
  metadata,
  onDownload,
  onCreateAnother,
}: WorkflowGenerationSuccessProps) {
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState(false);

  const configString = JSON.stringify(mcpConfig, null, 2);
  const installCommands = `# Extract the downloaded package
unzip ${serverName.toLowerCase().replace(/\s+/g, "-")}.zip
cd ${serverName.toLowerCase().replace(/\s+/g, "-")}

# Install dependencies
npm install

# Start the server
npm start`;

  const handleCopyConfig = async () => {
    await navigator.clipboard.writeText(configString);
    setCopiedConfig(true);
    setTimeout(() => setCopiedConfig(false), 2000);
  };

  const handleCopyCommands = async () => {
    await navigator.clipboard.writeText(installCommands);
    setCopiedCommand(true);
    setTimeout(() => setCopiedCommand(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Success Banner */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
      >
        <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-500/30">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <div className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-400" />
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-white mb-1">
                  Workflow Server Generated!
                </h2>
                <p className="text-green-200">
                  Your custom workflow server{" "}
                  <span className="font-semibold">{serverName}</span> is ready
                  to download and deploy locally.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Server Info */}
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-purple-400" />
            Server Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Total Tools</p>
              <p className="text-xl font-bold text-white">
                {metadata.totalTools}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Source Servers</p>
              <p className="text-xl font-bold text-white">
                {metadata.totalServers}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Complexity</p>
              <Badge
                className={`${
                  metadata.complexity === "simple"
                    ? "bg-green-500/20 text-green-300"
                    : metadata.complexity === "moderate"
                    ? "bg-yellow-500/20 text-yellow-300"
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {metadata.complexity}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Est. Runtime</p>
              <p className="text-sm font-medium text-white">
                {metadata.estimatedTime}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Download Section */}
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Download className="w-5 h-5 text-blue-400" />
            Step 1: Download Server Package
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-300">
            Download the complete server package including all code,
            configuration, and documentation.
          </p>
          <Button
            onClick={onDownload}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white"
            size="lg"
          >
            <Download className="w-4 h-4 mr-2" />
            Download Server Package (.zip)
          </Button>
        </CardContent>
      </Card>

      {/* Installation Instructions */}
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Terminal className="w-5 h-5 text-green-400" />
            Step 2: Install & Run Locally
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-300">
            Extract the package and run these commands in your terminal:
          </p>
          <div className="relative">
            <pre className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto">
              <code>{installCommands}</code>
            </pre>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyCommands}
              className="absolute top-2 right-2 text-slate-400 hover:text-white"
            >
              {copiedCommand ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* MCP Configuration */}
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <FileCode className="w-5 h-5 text-yellow-400" />
            Step 3: Configure Claude Desktop
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-300">
            Add this configuration to your Claude Desktop config file:
          </p>
          <div className="relative">
            <pre className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 text-sm text-slate-300 overflow-x-auto max-h-64">
              <code>{configString}</code>
            </pre>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyConfig}
              className="absolute top-2 right-2 text-slate-400 hover:text-white"
            >
              {copiedConfig ? (
                <CheckCircle className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
            <p className="text-sm text-blue-300 flex items-start gap-2">
              <BookOpen className="w-4 h-4 mt-0.5 shrink-0" />
              <span>
                Config file location:{" "}
                <code className="text-blue-200">
                  ~/Library/Application
                  Support/Claude/claude_desktop_config.json
                </code>{" "}
                (macOS)
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-purple-500/30">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-white font-semibold">What&apos;s Next?</h3>
              <p className="text-sm text-slate-300">
                Create another workflow or manage your custom servers
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={onCreateAnother}
                variant="outline"
                className="text-slate-300 border-slate-600 hover:bg-slate-700"
              >
                Create Another Workflow
              </Button>
              <Button
                onClick={() =>
                  (window.location.href = `/custom-server?tab=manage&serverId=${serverId}`)
                }
                className="bg-purple-600 hover:bg-purple-500 text-white"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Manage Server
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
