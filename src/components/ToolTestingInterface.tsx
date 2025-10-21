"use client";

import { useState, useCallback } from "react";
import { MotionDiv,MotionButton,AnimatePresence } from "@/lib/motion";
import {
  Play,
  Copy,
  Check,
  AlertCircle,
  Clock,
  Code,
  ChevronDown,
  ChevronRight,
  Trash2,
  Search,
  Settings,
  Zap,
  Plug,
  Loader2,
} from "lucide-react";
import type { MCPServer, Tool } from "@/types/community";
import { useMCPConnection } from "@/hooks/useMCPConnection";
import { MCPToolExecution, MCPToolResponse, MCPToolSchema } from "@/types/mcp";

interface ToolTestingInterfaceProps {
  server: MCPServer;
}

type ConnectionMode = "websocket" | "http";

type UnifiedTool = Tool | MCPToolSchema;

interface ParameterInputProps {
  name: string;
  type: string;
  required?: boolean;
  description?: string;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
}

function ParameterInput({
  name,
  type,
  required,
  description,
  value,
  onChange,
}: ParameterInputProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300">
        {name}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>

      {type === "boolean" ? (
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={value as boolean}
            onChange={(e) => onChange(e.target.checked)}
            className="rounded bg-slate-800/30 text-blue-500 focus:ring-blue-500 focus:ring-offset-0 focus:ring-1"
          />
          <span className="text-sm text-slate-400">Enable</span>
        </label>
      ) : type === "number" ? (
        <input
          type="number"
          value={value as number}
          onChange={(e) => onChange(Number(e.target.value))}
          placeholder={`Enter ${name}...`}
          className="w-full px-3 py-2 bg-slate-800/30 rounded-lg text-slate-200 placeholder-slate-500 focus:bg-slate-800/50 focus:outline-none transition-colors"
        />
      ) : (
        <textarea
          value={value as string}
          onChange={(e) => onChange(e.target.value)}
          placeholder={description || `Enter ${name}...`}
          rows={type === "array" || type === "object" ? 3 : 1}
          className="w-full px-3 py-2 bg-slate-800/30 rounded-lg text-slate-200 placeholder-slate-500 focus:bg-slate-800/50 focus:outline-none transition-colors resize-none"
        />
      )}

      {description && <p className="text-xs text-slate-500">{description}</p>}
    </div>
  );
}

interface ResponseDisplayProps {
  response: MCPToolResponse;
  onCopy: () => void;
  copied: boolean;
}

function ResponseDisplay({ response, onCopy, copied }: ResponseDisplayProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl glass-effect ${
        response.isError ? "bg-red-500/5" : "bg-green-500/5"
      }`}
    >
      <div
        className="flex items-center justify-between p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400" />
          )}
          <div className="flex items-center gap-2">
            {response.isError ? (
              <AlertCircle className="w-4 h-4 text-red-400" />
            ) : (
              <Check className="w-4 h-4 text-green-400" />
            )}
            <span className="font-medium text-slate-200">
              {response.isError ? "Error Response" : "Success Response"}
            </span>
          </div>
          {response.executionTime && (
            <span className="text-xs text-slate-500 flex items-center gap-1 bg-slate-800/50 px-2 py-1 rounded">
              <Clock className="w-3 h-3" />
              {response.executionTime}ms
            </span>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onCopy();
          }}
          className="flex items-center gap-1 px-3 py-1 text-xs bg-slate-800/50 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-300"
        >
          {copied ? (
            <Check className="w-3 h-3" />
          ) : (
            <Copy className="w-3 h-3" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <MotionDiv
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">
              <div className="bg-slate-900/50 rounded-lg p-4 max-h-60 overflow-y-auto">
                <pre className="text-sm text-slate-300 whitespace-pre-wrap">
                  {JSON.stringify(response.content, null, 2)}
                </pre>
              </div>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>
    </MotionDiv>
  );
}

export default function ToolTestingInterface({
  server,
}: ToolTestingInterfaceProps) {
  const [selectedTool, setSelectedTool] = useState<UnifiedTool | null>(null);
  const [parameters, setParameters] = useState<
    Record<string, string | number | boolean | string[]>
  >({});
  const [copiedResponse, setCopiedResponse] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>("http");

  const {
    executions,
    executeTool,
    getConnection,
    clearExecutions,
    getServerInfo,
    isConnected,
  } = useMCPConnection();

  const connection = getConnection(server.id);
  const isLiveConnection = isConnected(server.id);
  const serverInfo = getServerInfo(server.id);

  // Debug logging
  console.log("ToolTestingInterface Debug:", {
    serverId: server.id,
    serverInfo,
    toolsCount: serverInfo?.tools?.length || 0,
    isLiveConnection,
    executionsCount: executions?.length || 0,
    executionsData: executions,
  });

  // Only use live tools from MCP server when connected
  const availableTools = isLiveConnection ? serverInfo?.tools || [] : [];

  // Filter tools based on search term
  const filteredTools = availableTools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper function to check if a tool is a static Tool or live MCPToolSchema
  const isStaticTool = (tool: UnifiedTool): tool is Tool => {
    return "parameters" in tool && Array.isArray(tool.parameters);
  };

  // Helper function to get parameters from either type
  const getToolParameters = useCallback((tool: UnifiedTool): string[] => {
    if (isStaticTool(tool)) {
      return tool.parameters;
    }
    // For MCPToolSchema, extract parameter names from inputSchema
    if ("inputSchema" in tool && tool.inputSchema?.properties) {
      return Object.keys(tool.inputSchema.properties);
    }
    return [];
  }, []);

  const handleToolSelect = useCallback(
    (tool: UnifiedTool) => {
      setSelectedTool(tool);
      // Initialize parameters with default values
      const initParams: Record<string, string | number | boolean | string[]> =
        {};
      const toolParameters = getToolParameters(tool);

      toolParameters.forEach((param) => {
        if (param.includes("?")) {
          // Optional parameter
          const paramName = param.replace("?", "");
          initParams[paramName] = paramName.includes("limit") ? 10 : "";
        } else {
          // Required parameter
          initParams[param] = "";
        }
      });
      setParameters(initParams);
    },
    [getToolParameters]
  );

  const handleParameterChange = useCallback(
    (name: string, value: string | number | boolean) => {
      setParameters((prev) => ({ ...prev, [name]: value }));
    },
    []
  );

  const handleExecuteTool = useCallback(async () => {
    if (!selectedTool || !connection || isExecuting) return;

    setIsExecuting(true);
    try {
      await executeTool(connection.id, selectedTool.name, parameters);
    } catch (error) {
      console.error("Failed to execute tool:", error);
    } finally {
      setIsExecuting(false);
    }
  }, [selectedTool, connection, parameters, executeTool, isExecuting]);

  const handleCopyResponse = useCallback((execution: MCPToolExecution) => {
    if (execution.response) {
      navigator.clipboard.writeText(
        JSON.stringify(execution.response.content, null, 2)
      );
      setCopiedResponse(execution.id);
      setTimeout(() => setCopiedResponse(null), 2000);
    }
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px]">
      {/* Left Panel - Tools List */}
      <div className="lg:col-span-1 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <Code className="w-5 h-5 text-blue-400" />
            Available Tools
            <span className="text-sm font-normal text-slate-500">
              ({filteredTools.length})
            </span>
          </h3>
          <div
            className={`text-xs px-2 py-1 rounded ${
              isLiveConnection
                ? "bg-green-500/20 text-green-400"
                : "bg-slate-800/30 text-slate-500"
            }`}
          >
            {isLiveConnection ? "Connected" : "Not Connected"}
          </div>
        </div>

        {/* Connection Mode Selector */}
        {server.connectionModes && (
          <div className="mb-4 p-3 bg-slate-800/30 rounded-lg">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Connection Mode
            </label>
            <div className="flex gap-2">
              {server.connectionModes.http?.enabled && (
                <button
                  onClick={() => setConnectionMode("http")}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    connectionMode === "http"
                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                      : "bg-slate-700/50 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  HTTP
                </button>
              )}
              {server.connectionModes.websocket?.enabled && (
                <button
                  onClick={() => setConnectionMode("websocket")}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    connectionMode === "websocket"
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-slate-700/50 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  <Plug className="w-4 h-4" />
                  WebSocket
                </button>
              )}
            </div>
            <div className="mt-2 text-xs text-slate-500">
              {connectionMode === "http" &&
                server.connectionModes.http?.description}
              {connectionMode === "websocket" &&
                server.connectionModes.websocket?.description}
            </div>
          </div>
        )}

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search tools..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800/30 rounded-lg text-slate-200 placeholder-slate-500 focus:bg-slate-800/50 focus:outline-none transition-colors"
          />
        </div>

        {/* Tools List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-2">
          {!isLiveConnection ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <div className="w-16 h-16 bg-slate-800/30 rounded-xl flex items-center justify-center mb-4">
                <Plug className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-lg font-medium text-slate-300 mb-2">
                No Connection
              </h3>
              <p className="text-sm text-slate-500 max-w-xs">
                Connect to an MCP server above to see available tools
              </p>
            </div>
          ) : filteredTools.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-8">
              <div className="w-16 h-16 bg-slate-800/30 rounded-xl flex items-center justify-center mb-4">
                <Search className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-lg font-medium text-slate-300 mb-2">
                No Tools Found
              </h3>
              <p className="text-sm text-slate-500 max-w-xs">
                {searchTerm
                  ? "Try adjusting your search term"
                  : "This server has no available tools"}
              </p>
            </div>
          ) : (
            filteredTools.map((tool, index) => (
              <MotionButton
                key={`${tool.name}-${index}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleToolSelect(tool)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 ${
                  selectedTool?.name === tool.name
                    ? "bg-blue-500/10"
                    : "bg-slate-800/20 hover:bg-slate-800/40"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={`p-2 rounded-lg ${
                      selectedTool?.name === tool.name
                        ? "bg-blue-500/20"
                        : "bg-slate-700/50"
                    }`}
                  >
                    <Zap className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-slate-200 truncate">
                      {tool.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {getToolParameters(tool).length} parameters
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-400 line-clamp-2">
                  {tool.description}
                </div>
              </MotionButton>
            ))
          )}
        </div>
      </div>

      {/* Right Panel - Tool Testing */}
      <div className="lg:col-span-2 flex flex-col">
        {selectedTool ? (
          <>
            {/* Tool Header */}
            <div className="bg-slate-800/20 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-blue-500/20 rounded-xl">
                  <Play className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-200">
                    {selectedTool.name}
                  </h3>
                  <p className="text-sm text-slate-400">
                    Configure and test this tool
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                {selectedTool.description}
              </p>
            </div>

            {/* Parameters & Execution */}
            <div className="bg-slate-800/20 rounded-xl p-6 mb-6">
              {getToolParameters(selectedTool).length > 0 ? (
                <div className="space-y-4 mb-6">
                  <h4 className="text-sm font-medium text-slate-300 flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Parameters
                  </h4>
                  <div className="grid gap-4">
                    {getToolParameters(selectedTool).map((param: string) => {
                      const isOptional = param.includes("?");
                      const paramName = param.replace("?", "");

                      return (
                        <ParameterInput
                          key={paramName}
                          name={paramName}
                          type="string"
                          required={!isOptional}
                          value={
                            (parameters[paramName] as
                              | string
                              | number
                              | boolean) || ""
                          }
                          onChange={(value) =>
                            handleParameterChange(paramName, value)
                          }
                        />
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mb-6 p-4 bg-slate-700/30 rounded-lg">
                  <p className="text-sm text-slate-400">
                    This tool doesn&apos;t require any parameters.
                  </p>
                </div>
              )}

              <MotionButton
                whileHover={{ scale: isExecuting ? 1 : 1.02 }}
                whileTap={{ scale: isExecuting ? 1 : 0.98 }}
                onClick={handleExecuteTool}
                disabled={isExecuting}
                className={`w-full px-6 py-3 ${
                  isExecuting
                    ? "bg-slate-600 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                } text-white rounded-lg transition-all duration-200 flex items-center justify-center gap-2 font-medium`}
              >
                {isExecuting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Executing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Execute Tool
                  </>
                )}
              </MotionButton>
            </div>

            {/* Execution Results */}
            {executions.length > 0 && (
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-green-400" />
                    Execution History
                    <span className="text-sm font-normal text-slate-500">
                      ({executions.length})
                    </span>
                  </h4>
                  <button
                    onClick={clearExecutions}
                    className="flex items-center gap-1 px-3 py-1 text-xs bg-slate-800/30 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-400"
                  >
                    <Trash2 className="w-3 h-3" />
                    Clear
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                  {executions.map((execution) => (
                    <div key={execution.id}>
                      {execution.status === "pending" ? (
                        <div className="p-4 bg-slate-800/20 border border-slate-700/30 rounded-lg">
                          <div className="flex items-center gap-3 mb-2">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                            <span className="font-medium text-slate-300">
                              {execution.toolName}
                            </span>
                            <span className="text-xs text-slate-500">
                              {execution.timestamp.toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-sm text-slate-400">
                            Executing tool...
                          </p>
                        </div>
                      ) : execution.response ? (
                        <ResponseDisplay
                          response={execution.response}
                          onCopy={() => handleCopyResponse(execution)}
                          copied={copiedResponse === execution.id}
                        />
                      ) : execution.status === "error" ? (
                        <div className="p-4 bg-red-900/20 border border-red-700/30 rounded-lg">
                          <div className="flex items-center gap-3 mb-2">
                            <AlertCircle className="w-4 h-4 text-red-400" />
                            <span className="font-medium text-red-300">
                              {execution.toolName}
                            </span>
                            <span className="text-xs text-slate-500">
                              {execution.timestamp.toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-sm text-red-400">
                            {execution.error || "Execution failed"}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-slate-800/30 rounded-xl flex items-center justify-center mb-4 mx-auto">
                <Code className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-lg font-medium text-slate-300 mb-2">
                Select a Tool
              </h3>
              <p className="text-sm text-slate-500">
                Choose a tool from the left panel to start testing
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
