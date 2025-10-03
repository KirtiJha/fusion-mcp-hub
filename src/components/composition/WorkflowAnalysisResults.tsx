"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  AlertTriangle,
  Info,
  Server,
  Wrench,
  ArrowRight,
  Clock,
  Layers,
  Download,
  Edit,
  Loader2,
} from "lucide-react";
import type {
  WorkflowIntent,
  ToolRecommendation,
  GeneratedWorkflow,
} from "@/services/workflowAnalysisService";

interface WorkflowAnalysisResultsProps {
  intent: WorkflowIntent;
  recommendations: ToolRecommendation[];
  workflow: GeneratedWorkflow;
  validation: {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  };
  onGenerate: (selectedServers: string[]) => void;
  onEdit: () => void;
  isGenerating?: boolean;
}

export function WorkflowAnalysisResults({
  intent,
  recommendations,
  workflow,
  validation,
  onGenerate,
  onEdit,
  isGenerating = false,
}: WorkflowAnalysisResultsProps) {
  const [selectedServers, setSelectedServers] = useState<Set<string>>(
    new Set(recommendations.slice(0, 5).map((r) => r.serverId))
  );

  const toggleServer = (serverId: string) => {
    const newSelected = new Set(selectedServers);
    if (newSelected.has(serverId)) {
      newSelected.delete(serverId);
    } else {
      newSelected.add(serverId);
    }
    setSelectedServers(newSelected);
  };

  const handleGenerate = () => {
    onGenerate(Array.from(selectedServers));
  };

  const selectedRecs = recommendations.filter((r) =>
    selectedServers.has(r.serverId)
  );
  const totalTools = selectedRecs.reduce((sum, r) => sum + r.tools.length, 0);

  // Show loading overlay when generating
  if (isGenerating) {
    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center min-h-[600px]"
        >
          <Card className="bg-slate-800 border-slate-700 p-8 max-w-md mx-4">
            <CardContent className="space-y-6 pt-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <Loader2 className="w-16 h-16 text-blue-400 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Server className="w-8 h-8 text-blue-300" />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold text-white">
                    Generating Server Package
                  </h3>
                  <p className="text-sm text-slate-400">
                    Please wait while we create your custom MCP server...
                  </p>
                </div>

                <div className="w-full space-y-3 mt-4">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center text-sm text-slate-300"
                  >
                    <CheckCircle className="w-4 h-4 mr-2 text-green-400" />
                    Analyzing workflow requirements
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center text-sm text-slate-300"
                  >
                    <Loader2 className="w-4 h-4 mr-2 text-blue-400 animate-spin" />
                    Generating server code
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex items-center text-sm text-slate-400"
                  >
                    <div className="w-4 h-4 mr-2 rounded-full border-2 border-slate-600" />
                    Creating configuration files
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 }}
                    className="flex items-center text-sm text-slate-400"
                  >
                    <div className="w-4 h-4 mr-2 rounded-full border-2 border-slate-600" />
                    Packaging server
                  </motion.div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 mt-4">
                  <Clock className="w-3 h-3" />
                  <span>This usually takes 10-15 seconds</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Workflow Overview */}
      <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-white text-xl">
                {workflow.name}
              </CardTitle>
              <p className="text-sm text-slate-400">{workflow.description}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="text-slate-400 hover:text-white"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Intent
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Complexity</p>
              <Badge
                className={`${
                  workflow.complexity === "simple"
                    ? "bg-green-500/20 text-green-300"
                    : workflow.complexity === "moderate"
                    ? "bg-yellow-500/20 text-yellow-300"
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {workflow.complexity}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Estimated Time</p>
              <div className="flex items-center gap-1 text-white">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {workflow.estimatedExecutionTime}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Workflow Steps</p>
              <div className="flex items-center gap-1 text-white">
                <Layers className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {workflow.steps.length}
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Required Servers</p>
              <div className="flex items-center gap-1 text-white">
                <Server className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {recommendations.length}
                </span>
              </div>
            </div>
          </div>

          {/* Detected Actions */}
          {intent.parsedActions.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-slate-400">Detected Actions:</p>
              <div className="flex flex-wrap gap-2">
                {intent.parsedActions.map((action) => (
                  <Badge
                    key={action}
                    variant="outline"
                    className="bg-blue-500/10 text-blue-300 border-blue-500/30"
                  >
                    {action}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Validation Status */}
      {(!validation.isValid || validation.warnings.length > 0) && (
        <Card className="bg-slate-800/30 border-slate-700">
          <CardContent className="pt-6 space-y-3">
            {validation.errors.map((error, index) => (
              <div
                key={`error-${index}`}
                className="flex items-start gap-2 text-red-400 bg-red-500/10 px-3 py-2 rounded-lg"
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span className="text-sm">{error}</span>
              </div>
            ))}
            {validation.warnings.map((warning, index) => (
              <div
                key={`warning-${index}`}
                className="flex items-start gap-2 text-yellow-400 bg-yellow-500/10 px-3 py-2 rounded-lg"
              >
                <Info className="w-4 h-4 mt-0.5 shrink-0" />
                <span className="text-sm">{warning}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Server Recommendations */}
      <Card className="bg-slate-800/30 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-purple-400" />
            Recommended Servers ({recommendations.length})
          </CardTitle>
          <p className="text-sm text-slate-400">
            Select the servers you want to include in your workflow
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recommendations.map((rec, index) => (
              <motion.div
                key={rec.serverId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className={`cursor-pointer transition-all ${
                    selectedServers.has(rec.serverId)
                      ? "bg-blue-500/10 border-blue-500"
                      : "bg-slate-700/30 border-slate-600 hover:border-slate-500"
                  }`}
                  onClick={() => toggleServer(rec.serverId)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-1">
                        {selectedServers.has(rec.serverId) ? (
                          <CheckCircle className="w-5 h-5 text-blue-400" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-white font-medium">
                              {rec.serverName}
                            </h4>
                            <p className="text-sm text-slate-400 mt-0.5">
                              {rec.reason}
                            </p>
                          </div>
                          <Badge className="bg-purple-500/20 text-purple-300 shrink-0">
                            {rec.confidence}% match
                          </Badge>
                        </div>

                        {/* Tools */}
                        <div className="space-y-1">
                          <p className="text-xs text-slate-400 flex items-center gap-1">
                            <Wrench className="w-3 h-3" />
                            {rec.tools.length} tool
                            {rec.tools.length > 1 ? "s" : ""}:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {rec.tools.slice(0, 5).map((tool) => (
                              <Badge
                                key={tool.name}
                                variant="secondary"
                                className={`text-xs ${
                                  tool.required
                                    ? "bg-green-500/20 text-green-300 border border-green-500/30"
                                    : "bg-slate-700/50 text-slate-400"
                                }`}
                              >
                                {tool.name}
                                {tool.required && " *"}
                              </Badge>
                            ))}
                            {rec.tools.length > 5 && (
                              <Badge
                                variant="secondary"
                                className="text-xs bg-slate-700/50 text-slate-400"
                              >
                                +{rec.tools.length - 5} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workflow Steps Preview */}
      {workflow.steps.length > 0 && (
        <Card className="bg-slate-800/30 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-green-400" />
              Workflow Steps ({workflow.steps.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {workflow.steps.map((step, index) => (
                <div key={step.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center text-blue-300 text-sm font-medium">
                      {step.order}
                    </div>
                    {index < workflow.steps.length - 1 && (
                      <div className="w-0.5 h-full bg-slate-600 my-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-medium">
                        {step.action}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-500" />
                      <Badge
                        variant="outline"
                        className="bg-purple-500/10 text-purple-300 border-purple-500/30"
                      >
                        {step.toolName}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-400">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Generation Summary & Actions */}
      <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-purple-500/30">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-white font-semibold text-lg">
                Ready to Generate
              </h3>
              <p className="text-sm text-slate-300">
                Your workflow will include{" "}
                <span className="text-white font-medium">
                  {totalTools} tools
                </span>{" "}
                from{" "}
                <span className="text-white font-medium">
                  {selectedServers.size} servers
                </span>
              </p>
              {selectedServers.size === 0 && (
                <p className="text-sm text-yellow-400">
                  Please select at least one server to continue
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleGenerate}
                disabled={
                  selectedServers.size === 0 ||
                  isGenerating ||
                  !validation.isValid
                }
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Generate Server
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
