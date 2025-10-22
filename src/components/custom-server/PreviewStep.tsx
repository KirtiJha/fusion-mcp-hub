"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Server,
  Settings,
  Code,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";
import { CustomServerConfig } from "@/types/custom-server";
import { MCPServer } from "@/types/community";
import { useState } from "react";

interface PreviewStepProps {
  config: CustomServerConfig;
  servers: MCPServer[];
  onNext: () => void;
  onBack: () => void;
}

export function PreviewStep({
  config,
  servers,
  onNext,
  onBack,
}: PreviewStepProps) {
  const [copiedCode, setCopiedCode] = useState(false);

  const selectedServers = servers.filter((server) =>
    config.selectedServers.some((selected) => selected.serverId === server.id)
  );

  const totalTools = config.selectedServers.reduce(
    (total, server) => total + server.tools.length,
    0
  );

  const generateServerCode = () => {
    return `// Generated Custom MCP Server
import express from 'express';
import { MCPBridge } from '@/lib/mcp-bridge';

const app = express();
const PORT = ${config.deploymentConfig.port};

// Initialize MCP Bridge
const bridge = new MCPBridge({
  bridgePort: ${config.deploymentConfig.bridgePort},
  selectedServers: ${JSON.stringify(config.selectedServers, null, 2)}
});

// Health check endpoint
app.get('${config.deploymentConfig.healthEndpoint}', (req, res) => {
  res.json({ 
    status: 'healthy', 
    name: '${config.name}',
    version: '1.0.0',
    tools: ${totalTools}
  });
});

// Tools endpoint
app.get('${config.deploymentConfig.toolsEndpoint}', async (req, res) => {
  try {
    const tools = await bridge.getAvailableTools();
    res.json(tools);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve tools' });
  }
});

// Tool execution endpoint
app.post('/execute/:toolName', async (req, res) => {
  try {
    const { toolName } = req.params;
    const { params } = req.body;
    
    const result = await bridge.executeTool(toolName, params);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Tool execution failed' });
  }
});

app.listen(PORT, () => {
  console.log(\`Custom MCP Server "${config.name}" running on port \${PORT}\`);
  bridge.start();
});`;
  };

  const copyCode = async () => {
    await navigator.clipboard.writeText(generateServerCode());
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-white flex items-center gap-2 text-base">
            <Eye className="w-4 h-4 text-purple-400" />
            Preview Your Custom Server
          </CardTitle>
          <p className="text-slate-400 text-sm">
            Review your custom MCP server configuration before deployment.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Server Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Server className="w-4 h-4" />
                Server Details
              </h3>

              <div
                className={`p-3 rounded-lg bg-gradient-to-r ${config.color}`}
              >
                <div className="flex items-center gap-2.5 text-white">
                  <span className="text-xl">{config.icon}</span>
                  <div>
                    <h4 className="font-bold text-base">{config.name}</h4>
                    <p className="text-white/80 text-xs">{config.category}</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-700/30 p-3 rounded-lg">
                <p className="text-slate-300 text-xs leading-relaxed">
                  {config.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-700/30 p-2.5 rounded-lg text-center">
                  <p className="text-xl font-bold text-purple-400">
                    {selectedServers.length}
                  </p>
                  <p className="text-slate-400 text-xs">Source Servers</p>
                </div>
                <div className="bg-slate-700/30 p-2.5 rounded-lg text-center">
                  <p className="text-xl font-bold text-purple-400">
                    {totalTools}
                  </p>
                  <p className="text-slate-400 text-xs">Selected Tools</p>
                </div>
              </div>
            </div>

            {/* Configuration section - Hidden (remote server feature not released) */}
            {false && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Configuration
                </h3>

                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 px-3 bg-slate-700/30 rounded">
                    <span className="text-slate-300">Deployment Type</span>
                    <Badge variant="secondary" className="capitalize">
                      {config.deploymentConfig.type}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center py-2 px-3 bg-slate-700/30 rounded">
                    <span className="text-slate-300">Server Port</span>
                    <Badge variant="outline">
                      {config.deploymentConfig.port}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center py-2 px-3 bg-slate-700/30 rounded">
                    <span className="text-slate-300">Bridge Port</span>
                    <Badge variant="outline">
                      {config.deploymentConfig.bridgePort}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center py-2 px-3 bg-slate-700/30 rounded">
                    <span className="text-slate-300">Health Endpoint</span>
                    <Badge variant="outline">
                      {config.deploymentConfig.healthEndpoint}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center py-2 px-3 bg-slate-700/30 rounded">
                    <span className="text-slate-300">Tools Endpoint</span>
                    <Badge variant="outline">
                      {config.deploymentConfig.toolsEndpoint}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Separator className="bg-slate-600" />

          {/* Selected Servers and Tools */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-white">
              Selected Servers & Tools
            </h3>

            <div className="space-y-2.5">
              {config.selectedServers.map((serverConfig) => {
                const server = servers.find(
                  (s) => s.id === serverConfig.serverId
                );
                if (!server) return null;

                return (
                  <div
                    key={server.id}
                    className="bg-slate-700/30 p-3 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg">{server.icon}</span>
                        <div>
                          <h4 className="font-semibold text-white text-sm">
                            {server.name}
                          </h4>
                          <p className="text-slate-400 text-xs">
                            {server.category}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                          {serverConfig.tools.length} tools
                        </Badge>
                        {(server.hostingType === "remote" ||
                          server.hostingType === "both") && (
                          <Badge
                            variant="outline"
                            className="text-green-400 border-green-400"
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Remote
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {serverConfig.tools.map((tool) => (
                        <Badge
                          key={tool.name}
                          variant="outline"
                          className="text-xs px-1.5 py-0.5"
                        >
                          {tool.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Separator className="bg-slate-600" />

          {/* Generated Code Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Code className="w-4 h-4" />
                Generated Server Code
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={copyCode}
                className="flex items-center gap-1.5 text-xs h-8"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Code
                  </>
                )}
              </Button>
            </div>

            <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 max-h-64 overflow-y-auto">
              <pre className="text-slate-300 text-xs">
                <code>{generateServerCode()}</code>
              </pre>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={onBack}
              className="flex items-center gap-2 text-sm h-9"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </Button>
            <Button onClick={onNext} className="flex items-center gap-2 text-sm h-9">
              Create Server
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
