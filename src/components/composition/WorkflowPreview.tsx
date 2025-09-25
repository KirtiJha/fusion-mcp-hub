"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Play,
  Clock,
  CheckCircle,
  AlertTriangle,
  Settings,
  Download,
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { WorkflowTemplate, CompositionServer } from "@/types/composition";

interface WorkflowPreviewProps {
  template?: WorkflowTemplate;
  customServers?: CompositionServer[];
  analysisResults?: {
    score: number;
    issues: Array<{ type: "error" | "warning" | "info"; message: string }>;
    recommendations: string[];
  };
  onApply?: () => void;
  onDownloadConfig?: () => void;
  onCustomize?: () => void;
}

export function WorkflowPreview({
  template,
  customServers,
  analysisResults,
  onApply,
  onDownloadConfig,
  onCustomize,
}: WorkflowPreviewProps) {
  const [expandedServer, setExpandedServer] = useState<string | null>(null);
  const [showConnections] = useState(true);

  const servers = template?.servers || customServers || [];
  const isTemplate = !!template;

  if (servers.length === 0) {
    return (
      <Card className="bg-slate-800/30 border-slate-700">
        <CardContent className="py-12 text-center">
          <Settings className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-300 mb-2">
            No Workflow Selected
          </h3>
          <p className="text-slate-500">
            Select a template or add servers to preview the workflow
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleServerToggle = (serverId: string) => {
    setExpandedServer(expandedServer === serverId ? null : serverId);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // Show success feedback (you might want to add toast notification)
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
    }
  };

  const generateMCPConfig = () => {
    const config = {
      mcpServers: servers.reduce((acc, server) => {
        acc[server.alias || server.serverName] = {
          command: "node",
          args: [`${server.serverId}-bridge.js`],
          env: {
            SERVER_ID: server.serverId,
            SELECTED_TOOLS: server.selectedTools.join(","),
          },
        };
        return acc;
      }, {} as Record<string, unknown>),
    };
    return JSON.stringify(config, null, 2);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl text-white flex items-center mb-2">
                {isTemplate && template.icon && (
                  <span className="text-2xl mr-3">{template.icon}</span>
                )}
                {isTemplate ? template.name : "Custom Workflow"}
              </CardTitle>
              {isTemplate && (
                <div className="flex items-center space-x-4 mb-3">
                  <Badge
                    className={`text-xs ${
                      template.complexity === "beginner"
                        ? "bg-green-500/20 text-green-300"
                        : template.complexity === "intermediate"
                        ? "bg-yellow-500/20 text-yellow-300"
                        : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {template.complexity}
                  </Badge>
                  <div className="flex items-center text-sm text-slate-400">
                    <Clock className="w-4 h-4 mr-1" />
                    {template.estimatedTime}
                  </div>
                  <div className="flex items-center text-sm text-slate-400">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    {servers.length} servers
                  </div>
                </div>
              )}
              <p className="text-slate-300">
                {isTemplate
                  ? template.description
                  : `Custom workflow with ${servers.length} servers`}
              </p>
            </div>

            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(generateMCPConfig())}
                className="text-slate-300 border-slate-600 hover:bg-slate-700"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy Config
              </Button>
              {onDownloadConfig && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onDownloadConfig}
                  className="text-slate-300 border-slate-600 hover:bg-slate-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Analysis Results */}
      {analysisResults && (
        <Card className="bg-slate-800/30 border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg text-white flex items-center">
              <div
                className={`w-4 h-4 rounded-full mr-3 ${
                  analysisResults.score >= 80
                    ? "bg-green-400"
                    : analysisResults.score >= 60
                    ? "bg-yellow-400"
                    : "bg-red-400"
                }`}
              />
              Compatibility Analysis ({analysisResults.score}%)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analysisResults.issues.length > 0 && (
              <div className="space-y-3 mb-4">
                <h4 className="text-sm font-medium text-slate-300">
                  Issues Found:
                </h4>
                {analysisResults.issues.map((issue, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    {issue.type === "error" && (
                      <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                    )}
                    {issue.type === "warning" && (
                      <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                    )}
                    {issue.type === "info" && (
                      <CheckCircle className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    )}
                    <span
                      className={`text-sm ${
                        issue.type === "error"
                          ? "text-red-300"
                          : issue.type === "warning"
                          ? "text-yellow-300"
                          : "text-blue-300"
                      }`}
                    >
                      {issue.message}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {analysisResults.recommendations.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-slate-300">
                  Recommendations:
                </h4>
                <ul className="space-y-1">
                  {analysisResults.recommendations.map((rec, index) => (
                    <li
                      key={index}
                      className="flex items-start space-x-2 text-sm text-slate-400"
                    >
                      <div className="w-1 h-1 bg-slate-500 rounded-full mt-2 flex-shrink-0" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Server List */}
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <CardTitle className="text-lg text-white">Workflow Servers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {servers.map((server, index) => {
              const isExpanded = expandedServer === server.serverId;

              return (
                <div key={server.serverId} className="space-y-3">
                  {/* Server card */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-slate-700/50 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-sm font-semibold text-white">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium text-white">
                            {server.alias || server.serverName}
                          </h4>
                          <div className="flex items-center space-x-3 mt-1">
                            <Badge
                              className={`text-xs ${
                                server.required
                                  ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                                  : "bg-slate-600/20 text-slate-400"
                              }`}
                            >
                              {server.required ? "Required" : "Optional"}
                            </Badge>
                            <span className="text-xs text-slate-400">
                              {server.selectedTools.length} tools
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleServerToggle(server.serverId)}
                          className="text-slate-400 hover:text-slate-200"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {/* Expanded tools */}
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-slate-600"
                      >
                        <h5 className="text-sm font-medium text-slate-300 mb-2">
                          Selected Tools:
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {server.selectedTools.map((tool) => (
                            <div
                              key={tool}
                              className="bg-slate-800/50 rounded p-2"
                            >
                              <code className="text-xs text-green-400">
                                {tool}
                              </code>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>

                  {/* Connection arrow */}
                  {index < servers.length - 1 && showConnections && (
                    <div className="flex justify-center">
                      <div className="flex items-center space-x-2 text-slate-500 text-sm">
                        <div className="w-8 border-t border-slate-600" />
                        <ArrowRight className="w-4 h-4" />
                        <div className="w-8 border-t border-slate-600" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Use Cases (for templates) */}
      {isTemplate && template.useCases.length > 0 && (
        <Card className="bg-slate-800/30 border-slate-700">
          <CardHeader>
            <CardTitle className="text-lg text-white">Perfect For</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {template.useCases.map((useCase, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                  <span className="text-sm text-slate-300">{useCase}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action buttons */}
      <div className="flex justify-end space-x-3">
        {onCustomize && (
          <Button
            variant="outline"
            onClick={onCustomize}
            className="text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            <Settings className="w-4 h-4 mr-2" />
            Customize
          </Button>
        )}

        {isTemplate && (
          <Button
            variant="outline"
            onClick={() =>
              window.open(
                "https://github.com/fusion-mcp-hub/templates",
                "_blank"
              )
            }
            className="text-slate-300 border-slate-600 hover:bg-slate-700"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View Source
          </Button>
        )}

        {onApply && (
          <Button
            onClick={onApply}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white"
          >
            <Play className="w-4 h-4 mr-2" />
            Apply Workflow
          </Button>
        )}
      </div>
    </div>
  );
}
