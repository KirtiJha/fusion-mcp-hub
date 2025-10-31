/**
 * Browser Tool Bridge
 * 
 * Creates bridge tools for client-side and proxy servers.
 * These tools don't execute on the server - they signal the browser
 * and then WAIT for the actual result to come back.
 */

import { PlaygroundServerConfig } from "@/types/playground";
import { browserToolResults } from "./browser-tool-results";

export interface BrowserToolRequest {
  requestId: string;
  serverId: string;
  serverName: string;
  toolName: string;
  arguments: Record<string, unknown>;
  connectionMode: "client-side" | "proxy";
}

/**
 * Creates a bridge tool that signals the browser to execute
 */
export function createBrowserBridgeTool(
  serverConfig: PlaygroundServerConfig,
  toolName: string,
  toolDescription?: string
) {
  return {
    name: `${serverConfig.server.id}__${toolName}`,
    description: toolDescription || `Execute ${toolName} on ${serverConfig.server.name} (browser-side)`,
    
    // LangChain/LangGraph will call this function
    func: async (args: Record<string, unknown> | string) => {
      // Parse arguments - handle multiple formats
      let parsedArgs: Record<string, unknown>;
      
      // Case 1: Direct string (should not happen with z.record but handle it)
      if (typeof args === "string") {
        try {
          parsedArgs = JSON.parse(args);
        } catch {
          parsedArgs = { input: args };
        }
      } 
      // Case 2: Object with 'input' field containing JSON string
      else if (args && typeof args === "object" && "input" in args && typeof args.input === "string") {
        try {
          parsedArgs = JSON.parse(args.input);
        } catch {
          // If it's not valid JSON, use the whole args object
          parsedArgs = args;
        }
      }
      // Case 3: Direct object (already parsed)
      else if (args && typeof args === "object") {
        parsedArgs = args;
      }
      // Case 4: Empty or undefined
      else {
        parsedArgs = {};
      }

      console.log("[BrowserBridge] Original args:", args);
      console.log("[BrowserBridge] Parsed args:", parsedArgs);

      // Create unique request ID
      const requestId = `browser_tool_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Register this as a pending request
      browserToolResults.registerPending(requestId);

      // Return a special marker that the streaming parser will detect
      const request: BrowserToolRequest = {
        requestId,
        serverId: serverConfig.server.id,
        serverName: serverConfig.server.name,
        toolName,
        arguments: parsedArgs,
        connectionMode: serverConfig.connectionMode as "client-side" | "proxy",
      };

      // Return marker for browser to execute
      // NOTE: This is still synchronous - we return the marker immediately
      // The actual waiting happens in the agent's tool execution
      return `__BROWSER_TOOL_REQUEST__${JSON.stringify(request)}__END__`;
    },
  };
}

/**
 * Check if a tool result is a browser execution request
 */
export function isBrowserToolRequest(result: string): boolean {
  return typeof result === "string" && 
         result.includes("__BROWSER_TOOL_REQUEST__") && 
         result.includes("__END__");
}

/**
 * Extract browser tool request from result
 */
export function extractBrowserToolRequest(result: string): BrowserToolRequest | null {
  if (!isBrowserToolRequest(result)) return null;

  try {
    const match = result.match(/__BROWSER_TOOL_REQUEST__(.+?)__END__/);
    if (match && match[1]) {
      return JSON.parse(match[1]);
    }
  } catch (error) {
    console.error("Failed to parse browser tool request:", error);
  }

  return null;
}
