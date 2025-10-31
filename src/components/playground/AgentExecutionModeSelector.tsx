"use client";

import { usePlayground } from "@/contexts/PlaygroundContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Cpu, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function AgentExecutionModeSelector() {
  const { session, setAgentExecutionMode } = usePlayground();

  return (
    <div className="flex items-center space-x-2">
      <Cpu className="w-4 h-4 text-gray-400" />
      <Select
        value={session.agentExecutionMode || "local"}
        onValueChange={(mode) => {
          setAgentExecutionMode(mode as "local" | "proxy");
        }}
      >
        <SelectTrigger className="w-48 bg-gray-800/50 border-gray-700 text-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-gray-900 border-gray-800">
          <SelectItem value="local" className="text-white hover:bg-gray-800">
            <div className="flex items-center justify-between w-full">
              <span>Local Agent</span>
            </div>
          </SelectItem>
          <SelectItem value="proxy" className="text-white hover:bg-gray-800">
            <div className="flex items-center justify-between w-full">
              <span>Proxy Agent</span>
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="w-4 h-4 text-gray-500 cursor-help" />
          </TooltipTrigger>
          <TooltipContent className="bg-gray-800 border-gray-700 text-white max-w-sm">
            <div className="space-y-2">
              <p className="font-semibold">Agent Execution Mode:</p>
              <div>
                <p className="font-medium">• Local Agent:</p>
                <p className="text-sm text-gray-400">
                  Runs the agent in the browser. Tools execute asynchronously via browser bridge.
                  May have timing issues with tool results.
                </p>
              </div>
              <div>
                <p className="font-medium">• Proxy Agent (Recommended):</p>
                <p className="text-sm text-gray-400">
                  Runs the entire agent on the proxy server with direct MCP access.
                  Synchronous tool execution, no timing issues, better reliability.
                </p>
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
