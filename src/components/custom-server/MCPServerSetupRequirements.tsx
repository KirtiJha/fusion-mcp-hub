"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Server,
  Settings,
  CheckCircle,
  Code,
} from "lucide-react";
import { SelectedServer } from "@/types/custom-server";
import { toast } from "sonner";
import { useServers } from "@/hooks/useServers";

interface MCPServerSetupRequirementsProps {
  selectedServers: SelectedServer[];
}

interface ServerConfigType {
  mcpKey: string;
  githubUrl: string;
  description: string;
  config: {
    command: string;
    args: string[];
    env: Record<string, string>;
  };
  setupSteps: string[];
}

export function MCPServerSetupRequirements({
  selectedServers,
}: MCPServerSetupRequirementsProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const { servers } = useServers();

  const toggleSection = (serverId: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [serverId]: !prev[serverId],
    }));
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  // Server configuration mapping - enhanced with actual server data
  const getServerConfig = (
    serverId: string,
    serverName: string
  ): ServerConfigType => {
    // Find the actual server data
    const actualServer = servers.find((s) => s.id === serverId);

    const configs: Record<string, ServerConfigType> = {
      "salesforce-mcp-server": {
        mcpKey: "salesforce",
        githubUrl: "https://github.com/kirtijha/salesforce-mcp-server",
        description:
          "Salesforce CRM integration with advanced query capabilities",
        config: {
          command: "node",
          args: ["path/to/salesforce-server.js"],
          env: {
            SALESFORCE_USERNAME: "your_username",
            SALESFORCE_PASSWORD: "your_password_and_security_token",
            SALESFORCE_INSTANCE_URL: "https://your-instance.salesforce.com",
          },
        },
        setupSteps: [
          "Install Salesforce MCP server package",
          "Configure Salesforce credentials in environment variables",
          "Ensure proper API permissions are set in Salesforce",
        ],
      },
      "milvus-mcp-server": {
        mcpKey: "milvus",
        githubUrl: "https://github.com/your-org/milvus-mcp-server",
        description: "Vector database operations with Milvus integration",
        config: {
          command: "python",
          args: ["path/to/milvus-server.py"],
          env: {
            MILVUS_HOST: "localhost",
            MILVUS_PORT: "19530",
            MILVUS_USERNAME: "your_username",
            MILVUS_PASSWORD: "your_password",
          },
        },
        setupSteps: [
          "Install Milvus MCP server dependencies",
          "Configure Milvus connection parameters",
          "Ensure Milvus service is running and accessible",
        ],
      },
    };

    // Use actual server data if available
    const defaultConfig: ServerConfigType = {
      mcpKey: serverId.toLowerCase().replace(/-mcp-server$/, ""),
      githubUrl:
        actualServer?.githubUrl || `https://github.com/your-org/${serverId}`,
      description:
        actualServer?.description || `${serverName} integration server`,
      config: {
        command: "node",
        args: [`path/to/${serverId}.js`],
        env: {},
      },
      setupSteps: actualServer?.setupInstructions?.map(
        (inst) => inst.description
      ) || [
        `Install ${serverName} MCP server`,
        "Configure required environment variables",
        "Ensure all dependencies are properly set up",
      ],
    };

    return configs[serverId] || defaultConfig;
  };

  const generateMcpJsonConfig = () => {
    const servers: Record<
      string,
      {
        command: string;
        args: string[];
        env: Record<string, string>;
        type: string;
      }
    > = {};

    selectedServers.forEach((server) => {
      const config = getServerConfig(server.serverId, server.serverName);
      // Use server ID directly as the key - tool-agnostic format
      servers[server.serverId] = {
        command: config.config.command,
        args: config.config.args,
        env: config.config.env,
        type: "stdio",
      };
    });

    // Return just the server configurations without tool-specific wrappers
    // Users can add these to their AI tool's config file structure
    return servers;
  };

  const mcpConfigJson = JSON.stringify(generateMcpJsonConfig(), null, 2);

  if (selectedServers.length === 0) {
    return null;
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700 border-l-4 border-l-amber-500">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          MCP Server Setup Requirements
        </CardTitle>
        <div className="text-slate-300 space-y-2">
          <p>
            ⚠️ <strong>Important:</strong> For your custom server to work
            properly, the parent MCP servers need to be configured in your AI
            tool&apos;s MCP configuration first.
          </p>
          <p className="text-sm text-slate-400">
            Since this application runs on a server, we cannot directly modify
            your local configuration. Please follow the setup instructions below
            for each selected server, then add the configurations to your AI
            tool&apos;s config file.
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Server-specific configurations */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-400" />
            Required Server Configurations
          </h4>

          {selectedServers.map((server) => {
            const config = getServerConfig(server.serverId, server.serverName);
            const isOpen = openSections[server.serverId];

            return (
              <Collapsible
                key={server.serverId}
                open={isOpen}
                onOpenChange={() => toggleSection(server.serverId)}
              >
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between p-4 h-auto bg-slate-700/30 hover:bg-slate-700/50 border border-slate-600"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                        <Settings className="w-4 h-4 text-purple-400" />
                      </div>
                      <div className="text-left flex-1 min-w-0">
                        <div className="font-semibold text-white truncate">
                          {server.serverName}
                        </div>
                        <div className="text-sm text-slate-400 break-words overflow-hidden max-h-10 leading-tight">
                          {config.description}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge
                        variant="secondary"
                        className="bg-slate-600 text-slate-200 whitespace-nowrap"
                      >
                        {server.tools.length} tool
                        {server.tools.length !== 1 ? "s" : ""}
                      </Badge>
                      <Badge
                        variant="outline"
                        className="border-amber-500 text-amber-400 whitespace-nowrap"
                      >
                        Setup Required
                      </Badge>
                    </div>
                  </Button>
                </CollapsibleTrigger>

                <CollapsibleContent className="mt-2">
                  <Card className="bg-slate-700/20 border-slate-600">
                    <CardContent className="p-4 space-y-4">
                      {/* Setup Steps */}
                      <div>
                        <h5 className="font-semibold text-white mb-2 flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          Setup Steps
                        </h5>
                        <ul className="space-y-1 text-sm text-slate-300 ml-6">
                          {config.setupSteps.map(
                            (step: string, index: number) => (
                              <li key={index} className="list-disc">
                                {step}
                              </li>
                            )
                          )}
                        </ul>
                      </div>

                      {/* Configuration */}
                      <div>
                        <h5 className="font-semibold text-white mb-2 flex items-center gap-2">
                          <Code className="w-4 h-4 text-blue-400" />
                          Server Configuration
                        </h5>
                        <div className="bg-slate-800 rounded-lg p-3 relative">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="absolute top-2 right-2 h-8 w-8 p-0"
                            onClick={() =>
                              copyToClipboard(
                                JSON.stringify(
                                  {
                                    [server.serverId]: config.config,
                                  },
                                  null,
                                  2
                                )
                              )
                            }
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <pre className="text-xs text-slate-300 overflow-x-auto pr-10">
                            {JSON.stringify(
                              {
                                [server.serverId]: config.config,
                              },
                              null,
                              2
                            )}
                          </pre>
                        </div>
                      </div>

                      {/* Tools included */}
                      <div>
                        <h5 className="font-semibold text-white mb-2">
                          Selected Tools
                        </h5>
                        <div className="flex flex-wrap gap-2">
                          {server.tools.map((tool, index) => (
                            <Badge
                              key={index}
                              variant="outline"
                              className="text-xs"
                            >
                              {tool.name}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* GitHub link */}
                      {config.githubUrl && (
                        <div className="pt-2 border-t border-slate-600">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() =>
                              window.open(config.githubUrl, "_blank")
                            }
                          >
                            <ExternalLink className="w-4 h-4" />
                            View on GitHub
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>

        {/* Server Configuration Summary */}
        <div className="space-y-3">
          <h4 className="text-lg font-semibold text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-green-400" />
            Required Server Configurations
          </h4>
          <p className="text-sm text-slate-400">
            Add these server configurations to your AI tool&apos;s MCP
            configuration file. Each AI tool uses a different structure - wrap
            these configurations appropriately:
          </p>
          <ul className="text-sm text-slate-400 ml-4 space-y-1">
            <li>
              • VS Code:{" "}
              <code className="bg-slate-700 px-1 py-0.5 rounded text-xs">
                {'{ "servers": { ... } }'}
              </code>
            </li>
            <li>
              • Claude Desktop:{" "}
              <code className="bg-slate-700 px-1 py-0.5 rounded text-xs">
                {'{ "mcpServers": { ... } }'}
              </code>
            </li>
            <li>
              • Cline:{" "}
              <code className="bg-slate-700 px-1 py-0.5 rounded text-xs">
                Check Cline&apos;s documentation
              </code>
            </li>
          </ul>

          <Card className="bg-slate-800 border-slate-600">
            <CardContent className="p-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-medium text-slate-300">
                  Server Configurations
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() => copyToClipboard(mcpConfigJson)}
                >
                  <Copy className="w-4 h-4" />
                  Copy Configurations
                </Button>
              </div>
              <pre className="text-xs text-slate-300 overflow-x-auto bg-slate-900 p-3 rounded">
                {mcpConfigJson}
              </pre>
            </CardContent>
          </Card>
        </div>

        {/* Important notes */}
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
          <h5 className="font-semibold text-amber-400 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Important Notes
          </h5>
          <ul className="space-y-1 text-sm text-amber-200">
            <li>• Ensure all environment variables are properly set</li>
            <li>
              • Verify that the server paths in your configuration are correct
            </li>
            <li>
              • Test each server individually before using the custom server
            </li>
            <li>
              • Restart your AI tool (VS Code, Claude Desktop, etc.) after
              configuration changes
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
