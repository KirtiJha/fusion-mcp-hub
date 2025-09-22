"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Download,
  ExternalLink,
  Trash2,
  Copy,
  Check,
  Server,
  Code,
  FileText,
} from "lucide-react";

interface SelectedServer {
  serverId: string;
  serverName: string;
  tools: Array<{
    name: string;
    description: string;
    parameters?: string[];
    example?: string;
    serverId?: string;
    serverName?: string;
  }>;
  endpoint: string;
  isLocal: boolean;
}

interface CustomServer {
  _id?: string;
  id: string;
  name: string;
  description: string;
  category: string | null;
  icon: string | null;
  color: string | null;
  selectedServers: SelectedServer[];
  deploymentConfig: {
    type: "local" | "remote";
    port: number;
    bridgePort: number;
    healthEndpoint: string;
    toolsEndpoint: string;
  };
  status: string;
  deploymentStatus?: string;
  createdAt: string;
  updatedAt?: string;
  serverUrl: string;
  healthEndpoint: string;
  toolsEndpoint: string;
  mcpConfig: Record<string, unknown>;
  serverCode?: string;
  packageJson?: string;
}

export function CustomServerManagement() {
  const [servers, setServers] = useState<CustomServer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedConfig, setCopiedConfig] = useState<string | null>(null);

  useEffect(() => {
    fetchCustomServers();
  }, []);

  console.log("CustomServerManagement - servers:", servers);
  console.log("CustomServerManagement - loading:", loading);
  console.log("CustomServerManagement - error:", error);

  const fetchCustomServers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/custom-servers");
      if (!response.ok) throw new Error("Failed to fetch servers");

      const data = await response.json();
      console.log("CustomServerManagement - API response:", data); // Debug log
      setServers(data.servers || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (serverId: string) => {
    if (!confirm("Are you sure you want to delete this custom server?")) return;

    try {
      const response = await fetch(`/api/custom-servers/${serverId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete server");

      setServers(servers.filter((s) => s.id !== serverId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete server");
    }
  };

  const handleDownload = (serverId: string) => {
    window.open(`/api/custom-servers/${serverId}/download`, "_blank");
  };

  const copyMcpConfig = async (server: CustomServer) => {
    const configText = JSON.stringify(server.mcpConfig, null, 2);
    await navigator.clipboard.writeText(configText);
    setCopiedConfig(server.id);
    setTimeout(() => setCopiedConfig(null), 2000);
  };

  const testHealthEndpoint = (server: CustomServer) => {
    // Show deployment instructions instead of trying to connect
    const instructions = `To test the health endpoint for "${server.name}":

🏃 STEP 1: Deploy the Server
1. Click "Download" to get the server package
2. Extract the ZIP file
3. Run: npm install
4. Run: npm start

� STEP 2: Test Health Endpoint
• URL: ${server.healthEndpoint}
• Method: GET
• Expected: Server status and metadata

📋 STEP 3: Verify Response
The health endpoint should return:
• Server status and name
• Available tools count
• Timestamp and version info

💡 TIP: Server runs on port ${server.deploymentConfig.port}`;

    alert(instructions);
  };

  const testToolsEndpoint = (server: CustomServer) => {
    // Show deployment instructions for tools endpoint
    const instructions = `To test the tools endpoint for "${server.name}":

🏃 STEP 1: Deploy the Server First
1. Download and extract the server package
2. Run: npm install && npm start

🔧 STEP 2: Test Tools Endpoint  
• URL: ${server.toolsEndpoint}
• Method: GET
• Returns: List of ${server.selectedServers.reduce(
      (total, s) => total + s.tools.length,
      0
    )} available tools

📋 STEP 3: Available Tools
Your server combines tools from:
${server.selectedServers
  .map((s) => `• ${s.serverName} (${s.tools.length} tools)`)
  .join("\n")}

💡 TIP: Use POST ${server.serverUrl}/execute/{toolName} to run tools`;

    alert(instructions);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <Alert className="border-red-500 bg-red-500/10">
        <AlertDescription className="text-red-400">
          Error loading custom servers: {error}
        </AlertDescription>
      </Alert>
    );
  }

  if (servers.length === 0) {
    return (
      <Card className="bg-slate-800/50 border-slate-700">
        <CardContent className="p-12 text-center">
          <Server className="w-16 h-16 text-slate-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            No Custom Servers
          </h3>
          <p className="text-slate-400 mb-6">
            You haven&apos;t created any custom servers yet. Use the Server
            Builder to create your first custom MCP server.
          </p>
          <Button onClick={() => (window.location.href = "/custom-server")}>
            Create Custom Server
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Information Alert */}
      <Alert className="border-blue-500 bg-blue-500/10">
        <Server className="h-4 w-4" />
        <AlertDescription className="text-blue-300">
          <strong>How Custom Servers Work:</strong> Servers created here are
          configuration packages, not live deployments. Download the ZIP file,
          extract it, run{" "}
          <code className="bg-slate-700 px-1 rounded">
            npm install && npm start
          </code>
          to deploy locally. The MCP config shown below can then be used in your
          MCP client.
        </AlertDescription>
      </Alert>

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Your Custom Servers</h2>
        <Button onClick={fetchCustomServers} variant="outline" size="sm">
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {servers.map((server) => {
          const totalTools = server.selectedServers.reduce(
            (total, s) => total + s.tools.length,
            0
          );

          return (
            <Card key={server.id} className="bg-slate-800/50 border-slate-700">
              <CardHeader className="pb-4">
                <div className="p-4 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 mb-4">
                  <div className="flex items-center gap-3 text-white">
                    <span className="text-2xl">{server.icon || "🔧"}</span>
                    <div>
                      <h3 className="font-bold text-lg">{server.name}</h3>
                      <p className="text-white/80 text-sm">{server.category}</p>
                    </div>
                  </div>
                </div>

                <p className="text-slate-300 text-sm leading-relaxed">
                  {server.description}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-700/30 p-3 rounded-lg text-center">
                    <p className="text-lg font-bold text-purple-400">
                      {server.selectedServers.length}
                    </p>
                    <p className="text-slate-400 text-xs">Source Servers</p>
                  </div>
                  <div className="bg-slate-700/30 p-3 rounded-lg text-center">
                    <p className="text-lg font-bold text-purple-400">
                      {totalTools}
                    </p>
                    <p className="text-slate-400 text-xs">Total Tools</p>
                  </div>
                </div>

                {/* Configuration */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Port:</span>
                    <Badge variant="outline">
                      {server.deploymentConfig.port}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Type:</span>
                    <Badge variant="secondary" className="capitalize">
                      {server.deploymentConfig.type}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-400">Status:</span>
                    <Badge
                      variant={
                        server.deploymentStatus === "running"
                          ? "default"
                          : "secondary"
                      }
                      className={
                        server.deploymentStatus === "running"
                          ? "bg-green-100 text-green-800"
                          : "bg-blue-100 text-blue-800"
                      }
                    >
                      {server.deploymentStatus === "running"
                        ? "🟢 Running"
                        : "📦 Package Ready"}
                    </Badge>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2">
                  {/* Primary Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleDownload(server.id)}
                      className="flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyMcpConfig(server)}
                      className="flex items-center gap-2"
                    >
                      {copiedConfig === server.id ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          MCP Config
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Testing Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testHealthEndpoint(server)}
                      className="flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Health Instructions
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => testToolsEndpoint(server)}
                      className="flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Tools Instructions
                    </Button>
                  </div>

                  {/* Management Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(server.serverUrl, "_blank")}
                      className="flex items-center gap-2"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Open Server
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(server.id)}
                      className="flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </div>
                </div>

                {/* MCP Configuration Preview */}
                <details className="bg-slate-700/30 rounded-lg">
                  <summary className="p-3 cursor-pointer text-sm text-slate-300 hover:text-white">
                    <Code className="w-4 h-4 inline mr-2" />
                    MCP Configuration
                  </summary>
                  <div className="p-3 pt-0">
                    <pre className="text-xs text-slate-400 bg-slate-900 p-2 rounded overflow-x-auto">
                      {JSON.stringify(server.mcpConfig, null, 2)}
                    </pre>
                  </div>
                </details>

                {/* Created Date */}
                <div className="text-xs text-slate-500 text-center">
                  Created: {new Date(server.createdAt).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
