"use client";

import { useState, useEffect, useRef } from "react";
import { MotionDiv } from "@/lib/motion";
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
  Plus,
  X,
  ChevronRight,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import type {
  WorkflowIntent,
  ToolRecommendation,
  GeneratedWorkflow,
  RecommendedTool,
} from "@/services/workflowAnalysisService";
import type { MCPServer } from "@/types/community";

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
  onUpdateRecommendations?: (recommendations: ToolRecommendation[]) => void;
  availableServers?: MCPServer[];
  isGenerating?: boolean;
}

export function WorkflowAnalysisResults({
  intent,
  recommendations,
  workflow,
  validation,
  onGenerate,
  onEdit,
  onUpdateRecommendations,
  availableServers = [],
  isGenerating = false,
}: WorkflowAnalysisResultsProps) {
  const [selectedServers, setSelectedServers] = useState<Set<string>>(
    new Set(recommendations.slice(0, 5).map((r) => r.serverId))
  );

  // Dialog states for adding servers and tools
  const [showAddServerDialog, setShowAddServerDialog] = useState(false);
  const [showAddToolsDialog, setShowAddToolsDialog] = useState(false);
  const [selectedServerForTools, setSelectedServerForTools] =
    useState<ToolRecommendation | null>(null);
  const [newSelectedServers, setNewSelectedServers] = useState<Set<string>>(
    new Set()
  );
  const [newSelectedTools, setNewSelectedTools] = useState<Set<string>>(
    new Set()
  );
  
  // State for tracking which server groups are expanded in workflow steps
  const [expandedServerGroups, setExpandedServerGroups] = useState<Set<string>>(new Set());
  const initializedRef = useRef(false);

  // Initialize expanded state with first server group when workflow changes
  useEffect(() => {
    if (workflow.steps.length > 0 && !initializedRef.current) {
      const firstServerId = workflow.steps[0]?.serverId;
      if (firstServerId) {
        setExpandedServerGroups(new Set([firstServerId]));
        initializedRef.current = true;
      }
    }
  }, [workflow.steps]);

  const toggleServer = (serverId: string) => {
    const newSelected = new Set(selectedServers);
    if (newSelected.has(serverId)) {
      newSelected.delete(serverId);
    } else {
      newSelected.add(serverId);
    }
    setSelectedServers(newSelected);
  };

  // Handler for removing a server from recommendations
  const handleRemoveServer = (serverId: string) => {
    if (!onUpdateRecommendations) return;

    const updatedRecommendations = recommendations.filter(
      (r) => r.serverId !== serverId
    );
    onUpdateRecommendations(updatedRecommendations);

    // Also remove from selected
    const newSelected = new Set(selectedServers);
    newSelected.delete(serverId);
    setSelectedServers(newSelected);
  };

  // Handler for removing a tool from a server
  const handleRemoveTool = (serverId: string, toolName: string) => {
    if (!onUpdateRecommendations) return;

    const updatedRecommendations = recommendations.map((rec) => {
      if (rec.serverId === serverId) {
        return {
          ...rec,
          tools: rec.tools.filter((t) => t.name !== toolName),
        };
      }
      return rec;
    });

    onUpdateRecommendations(updatedRecommendations);
  };

  // Handler for adding new servers
  const handleAddServers = () => {
    if (!onUpdateRecommendations || newSelectedServers.size === 0) return;

    const serversToAdd = availableServers.filter((s) =>
      newSelectedServers.has(s.id)
    );

    const newRecommendations: ToolRecommendation[] = serversToAdd.map(
      (server) => ({
        serverId: server.id,
        serverName: server.name,
        tools: [], // Start with no tools selected - user can add them explicitly
        reason: "Manually added to workflow",
        confidence: 100,
        category: server.category,
      })
    );

    onUpdateRecommendations([...recommendations, ...newRecommendations]);

    // Auto-select the newly added servers
    const newSelected = new Set(selectedServers);
    serversToAdd.forEach((server) => newSelected.add(server.id));
    setSelectedServers(newSelected);

    setShowAddServerDialog(false);
    setNewSelectedServers(new Set());
  };

  // Handler for adding tools to a server
  const handleAddTools = () => {
    if (!onUpdateRecommendations || !selectedServerForTools) return;

    const server = availableServers.find(
      (s) => s.id === selectedServerForTools.serverId
    );
    if (!server) return;

    const toolsToAdd = (server.tools || [])
      .filter((t) => newSelectedTools.has(t.name || ""))
      .filter(
        (t) =>
          !selectedServerForTools.tools.some(
            (existing) => existing.name === t.name
          )
      );

    const newTools: RecommendedTool[] = toolsToAdd.map((tool) => ({
      name: tool.name || "",
      description: tool.description || "",
      parameters: [],
      matchedKeywords: [],
      usageInWorkflow: "Manually added",
      required: true, // Mark manually added tools as required (shows in green)
    }));

    const updatedRecommendations = recommendations.map((rec) => {
      if (rec.serverId === selectedServerForTools.serverId) {
        return {
          ...rec,
          tools: [...rec.tools, ...newTools],
        };
      }
      return rec;
    });

    onUpdateRecommendations(updatedRecommendations);
    setShowAddToolsDialog(false);
    setSelectedServerForTools(null);
    setNewSelectedTools(new Set());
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
        <MotionDiv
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
                  <MotionDiv
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center text-sm text-slate-300"
                  >
                    <CheckCircle className="w-4 h-4 mr-2 text-green-400" />
                    Analyzing workflow requirements
                  </MotionDiv>
                  <MotionDiv
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center text-sm text-slate-300"
                  >
                    <Loader2 className="w-4 h-4 mr-2 text-blue-400 animate-spin" />
                    Generating server code
                  </MotionDiv>
                  <MotionDiv
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                    className="flex items-center text-sm text-slate-400"
                  >
                    <div className="w-4 h-4 mr-2 rounded-full border-2 border-slate-600" />
                    Creating configuration files
                  </MotionDiv>
                  <MotionDiv
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 }}
                    className="flex items-center text-sm text-slate-400"
                  >
                    <div className="w-4 h-4 mr-2 rounded-full border-2 border-slate-600" />
                    Packaging server
                  </MotionDiv>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 mt-4">
                  <Clock className="w-3 h-3" />
                  <span>This usually takes 10-15 seconds</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </MotionDiv>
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

          {/* Advanced AI Analysis (if available) */}
          {workflow.metadata && (
            <div className="space-y-3 border-t border-slate-700 pt-4 mt-4">
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30">
                  <Wrench className="w-3 h-3 mr-1" />
                  Advanced AI Analysis
                </Badge>
                {workflow.metadata.algorithm && (
                  <span className="text-xs text-slate-500">
                    {workflow.metadata.algorithm}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {workflow.metadata.taskCount !== undefined && (
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <p className="text-xs text-slate-400 mb-1">Task Graph</p>
                    <p className="text-lg font-semibold text-white">
                      {workflow.metadata.taskCount} tasks
                    </p>
                  </div>
                )}
                {workflow.metadata.graphComplexity !== undefined && (
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <p className="text-xs text-slate-400 mb-1">Graph Complexity</p>
                    <p className="text-lg font-semibold text-white">
                      {workflow.metadata.graphComplexity}
                    </p>
                  </div>
                )}
                {workflow.metadata.parallelTasks !== undefined && (
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <p className="text-xs text-slate-400 mb-1">Parallelism</p>
                    <p className="text-lg font-semibold text-white">
                      {workflow.metadata.parallelTasks}x
                    </p>
                  </div>
                )}
                {workflow.metadata.patternsMatched !== undefined && (
                  <div className="bg-slate-800/50 rounded-lg p-3">
                    <p className="text-xs text-slate-400 mb-1">Patterns Matched</p>
                    <p className="text-lg font-semibold text-white">
                      {workflow.metadata.patternsMatched}
                    </p>
                  </div>
                )}
              </div>

              {/* Top Matched Patterns */}
              {workflow.metadata.topPatterns && workflow.metadata.topPatterns.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm text-slate-400">Matched Workflow Patterns:</p>
                  <div className="space-y-2">
                    {workflow.metadata.topPatterns.map((pattern: { name: string; similarity: number; successRate: number }, index: number) => (
                      <div
                        key={index}
                        className="flex items-center justify-between bg-slate-800/50 rounded-lg p-3"
                      >
                        <div className="flex items-center gap-2">
                          <Badge className="bg-green-500/20 text-green-300">
                            #{index + 1}
                          </Badge>
                          <span className="text-sm text-white">{pattern.name}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="text-slate-400">
                            {pattern.similarity}% match
                          </span>
                          <span className="text-green-400">
                            {pattern.successRate}% success
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-white flex items-center gap-2">
                <Server className="w-5 h-5 text-purple-400" />
                Recommended Servers ({recommendations.length})
              </CardTitle>
              <p className="text-sm text-slate-400">
                Select the servers you want to include in your workflow
              </p>
            </div>
            {onUpdateRecommendations && availableServers.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAddServerDialog(true)}
                className="flex items-center gap-1.5 border-purple-500/50 text-purple-300 hover:bg-purple-500/10 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Add Server</span>
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recommendations.map((rec, index) => (
              <MotionDiv
                key={rec.serverId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className={`transition-all ${
                    selectedServers.has(rec.serverId)
                      ? "bg-blue-500/10 border-blue-500"
                      : "bg-slate-700/30 border-slate-600 hover:border-slate-500"
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div
                        className="flex-shrink-0 mt-1 cursor-pointer"
                        onClick={() => toggleServer(rec.serverId)}
                      >
                        {selectedServers.has(rec.serverId) ? (
                          <CheckCircle className="w-5 h-5 text-blue-400" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className="flex-1 cursor-pointer"
                            onClick={() => toggleServer(rec.serverId)}
                          >
                            <h4 className="text-white font-medium">
                              {rec.serverName}
                            </h4>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge className="bg-purple-500/20 text-purple-300">
                              {rec.confidence.toFixed(1)}% match
                            </Badge>
                            {onUpdateRecommendations && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedServerForTools(rec);
                                  setShowAddToolsDialog(true);
                                }}
                                className="h-6 w-6 p-0 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10"
                                title="Add more tools"
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            )}
                            {onUpdateRecommendations && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveServer(rec.serverId);
                                }}
                                className="h-6 w-6 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                title="Remove server"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Tools */}
                        <div className="space-y-1">
                          <p className="text-xs text-slate-400 flex items-center gap-1">
                            <Wrench className="w-3 h-3" />
                            {rec.tools.length} tool
                            {rec.tools.length !== 1 ? "s" : ""}
                            {rec.tools.length === 0 && " selected"}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {rec.tools.length === 0 ? (
                              <Badge
                                variant="secondary"
                                className="text-xs bg-slate-700/30 text-slate-500 italic"
                              >
                                Click + to add tools
                              </Badge>
                            ) : (
                              rec.tools.map((tool) => (
                                <Badge
                                  key={tool.name}
                                  variant="secondary"
                                  className={`text-xs ${
                                    selectedServers.has(rec.serverId)
                                      ? "bg-green-500/20 text-green-300 border border-green-500/30"
                                      : "bg-slate-700/50 text-slate-300"
                                  }`}
                                >
                                  {tool.name}
                                  {onUpdateRecommendations && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveTool(
                                          rec.serverId,
                                          tool.name
                                        );
                                      }}
                                      className="ml-1.5 hover:text-red-400"
                                      title="Remove tool"
                                      aria-label="Remove tool"
                                    >
                                      <X className="w-2.5 h-2.5 inline" />
                                    </button>
                                  )}
                                </Badge>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </MotionDiv>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Workflow Steps Preview - Grouped by Server */}
      {workflow.steps.length > 0 && (() => {
        // Group steps by server
        const stepsByServer = workflow.steps.reduce((acc, step, index) => {
          const serverRec = recommendations.find(r => r.serverId === step.serverId);
          const serverId = step.serverId || 'unknown';
          const serverName = serverRec?.serverName || 'Unknown Server';
          
          if (!acc[serverId]) {
            acc[serverId] = {
              serverName,
              serverId,
              steps: [],
            };
          }
          acc[serverId].steps.push({ ...step, originalIndex: index });
          return acc;
        }, {} as Record<string, { serverName: string; serverId: string; steps: Array<typeof workflow.steps[0] & { originalIndex: number }> }>);

        const serverGroups = Object.values(stepsByServer);
        
        const toggleServerGroup = (serverId: string) => {
          const newExpanded = new Set(expandedServerGroups);
          if (newExpanded.has(serverId)) {
            newExpanded.delete(serverId);
          } else {
            newExpanded.add(serverId);
          }
          setExpandedServerGroups(newExpanded);
        };
        
        return (
          <Card className="bg-slate-800/30 border-slate-700">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Layers className="w-5 h-5 text-green-400" />
                    Workflow Execution Plan
                  </CardTitle>
                  <p className="text-sm text-slate-400 mt-1">
                    {workflow.steps.length} steps across {serverGroups.length} server{serverGroups.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {serverGroups.map((group) => {
                  const isExpanded = expandedServerGroups.has(group.serverId);
                  
                  return (
                    <div
                      key={group.serverId}
                      className="rounded-lg border border-slate-700 bg-slate-800/30 overflow-hidden"
                    >
                      {/* Server Group Header */}
                      <button
                        onClick={() => toggleServerGroup(group.serverId)}
                        className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          </div>
                          <Server className="w-4 h-4 text-blue-400" />
                          <span className="text-white font-medium">{group.serverName}</span>
                          <Badge variant="outline" className="bg-slate-700/50 text-slate-300 border-slate-600">
                            {group.steps.length} step{group.steps.length !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                        {/* Quick preview of tools when collapsed */}
                        {!isExpanded && group.steps.length <= 3 && (
                          <div className="flex items-center gap-2">
                            {group.steps.slice(0, 3).map((step) => (
                              <Badge
                                key={step.id}
                                className="bg-purple-500/10 text-purple-300 text-xs"
                              >
                                {step.toolName}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </button>

                      {/* Expandable Steps */}
                      {isExpanded && (
                        <div className="px-4 pb-4 space-y-3">
                          {group.steps.map((step) => (
                            <div
                              key={step.id}
                              className="flex gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-colors"
                            >
                              {/* Step Number Badge */}
                              <div className="flex-shrink-0">
                                <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 flex items-center justify-center">
                                  <span className="text-blue-300 text-xs font-semibold">
                                    {step.originalIndex + 1}
                                  </span>
                                </div>
                              </div>

                              {/* Step Details */}
                              <div className="flex-1 min-w-0 space-y-1.5">
                                {/* Action & Tool */}
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-white font-medium text-sm">
                                    {step.action}
                                  </span>
                                  <ArrowRight className="w-3 h-3 text-slate-500 flex-shrink-0" />
                                  <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                                    {step.toolName}
                                  </Badge>
                                </div>

                                {/* Description */}
                                <p className="text-xs text-slate-400 leading-relaxed">
                                  {step.description}
                                </p>

                                {/* Dependencies */}
                                {step.dependencies && step.dependencies.length > 0 && (
                                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                    <Clock className="w-3 h-3" />
                                    <span>Depends on step {step.dependencies.map(dep => workflow.steps.findIndex(s => s.id === dep) + 1).join(', ')}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })()}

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

      {/* Add Server Dialog */}
      <Dialog open={showAddServerDialog} onOpenChange={setShowAddServerDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-white">
              Add Servers to Workflow
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Select additional servers to add to your workflow recommendations
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[500px] pr-4">
            <div className="space-y-2">
              {availableServers
                .filter(
                  (server) =>
                    !recommendations.some((r) => r.serverId === server.id)
                )
                .map((server) => (
                  <div
                    key={server.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-slate-700/30 border border-slate-600 hover:border-slate-500 transition-colors"
                  >
                    <Checkbox
                      checked={newSelectedServers.has(server.id)}
                      onCheckedChange={(checked) => {
                        const updated = new Set(newSelectedServers);
                        if (checked) {
                          updated.add(server.id);
                        } else {
                          updated.delete(server.id);
                        }
                        setNewSelectedServers(updated);
                      }}
                    />
                    <div className="flex-1">
                      <h4 className="text-white font-medium">{server.name}</h4>
                      <p className="text-sm text-slate-400 mt-0.5">
                        {server.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {server.category}
                        </Badge>
                        <span className="text-xs text-slate-400">
                          {server.tools?.length || 0} tools
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              {availableServers.filter(
                (server) =>
                  !recommendations.some((r) => r.serverId === server.id)
              ).length === 0 && (
                <p className="text-center text-slate-400 py-8">
                  All available servers are already in your recommendations
                </p>
              )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowAddServerDialog(false);
                setNewSelectedServers(new Set());
              }}
              className="border-slate-600 text-slate-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddServers}
              disabled={newSelectedServers.size === 0}
              className="bg-purple-600 hover:bg-purple-500 text-white"
            >
              Add{" "}
              {newSelectedServers.size > 0 && `(${newSelectedServers.size})`}{" "}
              Server{newSelectedServers.size !== 1 ? "s" : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Tools Dialog */}
      <Dialog open={showAddToolsDialog} onOpenChange={setShowAddToolsDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="text-white">
              Add Tools from {selectedServerForTools?.serverName}
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Select additional tools to add from this server
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[500px] pr-4">
            <div className="space-y-2">
              {selectedServerForTools &&
                availableServers
                  .find((s) => s.id === selectedServerForTools.serverId)
                  ?.tools?.filter(
                    (tool) =>
                      !selectedServerForTools.tools.some(
                        (t) => t.name === tool.name
                      )
                  )
                  .map((tool) => (
                    <div
                      key={tool.name}
                      className="flex items-start gap-3 p-3 rounded-lg bg-slate-700/30 border border-slate-600 hover:border-slate-500 transition-colors"
                    >
                      <Checkbox
                        checked={newSelectedTools.has(tool.name || "")}
                        onCheckedChange={(checked) => {
                          const updated = new Set(newSelectedTools);
                          if (checked && tool.name) {
                            updated.add(tool.name);
                          } else if (tool.name) {
                            updated.delete(tool.name);
                          }
                          setNewSelectedTools(updated);
                        }}
                      />
                      <div className="flex-1">
                        <h4 className="text-white font-medium">{tool.name}</h4>
                        <p className="text-sm text-slate-400 mt-0.5">
                          {tool.description}
                        </p>
                      </div>
                    </div>
                  ))}
              {selectedServerForTools &&
                availableServers
                  .find((s) => s.id === selectedServerForTools.serverId)
                  ?.tools?.filter(
                    (tool) =>
                      !selectedServerForTools.tools.some(
                        (t) => t.name === tool.name
                      )
                  ).length === 0 && (
                  <p className="text-center text-slate-400 py-8">
                    All tools from this server are already included
                  </p>
                )}
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowAddToolsDialog(false);
                setSelectedServerForTools(null);
                setNewSelectedTools(new Set());
              }}
              className="border-slate-600 text-slate-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddTools}
              disabled={newSelectedTools.size === 0}
              className="bg-purple-600 hover:bg-purple-500 text-white"
            >
              Add {newSelectedTools.size > 0 && `(${newSelectedTools.size})`}{" "}
              Tool
              {newSelectedTools.size !== 1 ? "s" : ""}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
