"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import {
  PlaygroundSession,
  Message,
  PlaygroundServerConfig,
  AIModelConfig,
  StreamChunk,
  AVAILABLE_MODELS,
} from "@/types/playground";
import { MCPServer } from "@/types/community";
import { getHybridMCPManager } from "@/lib/playground/hybrid-mcp-manager";
import { AgentExecutionMode } from "@/types/playground";

interface PlaygroundContextType {
  session: PlaygroundSession;
  isStreaming: boolean;
  addServer: (server: MCPServer, preSelectedTools?: string[]) => void;
  removeServer: (serverId: string) => void;
  toggleServerEnabled: (serverId: string) => void;
  toggleTool: (serverId: string, toolName: string) => void;
  updateServerAuth: (serverId: string, authConfig: PlaygroundServerConfig["authConfig"]) => void;
  updateConnectionMode: (serverId: string, connectionMode: PlaygroundServerConfig["connectionMode"], localConfig?: PlaygroundServerConfig["localConfig"]) => void;
  setModelConfig: (config: AIModelConfig) => void;
  setAgentExecutionMode: (mode: AgentExecutionMode) => void;
  sendMessage: (content: string, attachments?: Message["attachments"]) => Promise<void>;
  clearMessages: () => void;
  messages: Message[];
}

const PlaygroundContext = createContext<PlaygroundContextType | undefined>(undefined);

export function PlaygroundProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<PlaygroundSession>({
    id: crypto.randomUUID(),
    name: "New Session",
    messages: [],
    servers: [],
    modelConfig: AVAILABLE_MODELS[0], // Default to first model
    agentExecutionMode: "local", // Default to local execution
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });

  const [isStreaming, setIsStreaming] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const addServer = useCallback((server: MCPServer, preSelectedTools?: string[]) => {
    setSession((prev) => {
      // Check if server already exists
      if (prev.servers.some((s) => s.server.id === server.id)) {
        return prev;
      }

      const tools = preSelectedTools || server.tools?.map((t) => t.name) || [];

      // Determine connection mode based on server type
      const hybridManager = getHybridMCPManager();
      const tempConfig: PlaygroundServerConfig = {
        server,
        enabled: true,
        selectedTools: tools,
        connectionStatus: "disconnected",
        connectionMode: "server-side", // Temporary for determination
      };
      const connectionMode = hybridManager.determineConnectionMode(tempConfig);

      const newServerConfig: PlaygroundServerConfig = {
        server,
        enabled: true,
        selectedTools: tools,
        connectionStatus: "disconnected",
        connectionMode,
        ...(connectionMode !== "server-side" && {
          localConfig: {
            port: server.connectionModes?.http?.port || server.connectionModes?.websocket?.port,
            endpoint: server.connectionModes?.http?.endpoint || server.connectionModes?.websocket?.endpoint,
            corsEnabled: false, // User needs to enable this
            // For proxy mode, set default proxy URL
            ...(connectionMode === "proxy" && {
              proxyUrl: "ws://localhost:8080",
            }),
          },
        }),
      };

      return {
        ...prev,
        servers: [...prev.servers, newServerConfig],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const removeServer = useCallback((serverId: string) => {
    setSession((prev) => ({
      ...prev,
      servers: prev.servers.filter((s) => s.server.id !== serverId),
      updatedAt: Date.now(),
    }));
  }, []);

  const toggleServerEnabled = useCallback((serverId: string) => {
    setSession((prev) => ({
      ...prev,
      servers: prev.servers.map((s) =>
        s.server.id === serverId ? { ...s, enabled: !s.enabled } : s
      ),
      updatedAt: Date.now(),
    }));
  }, []);

  const toggleTool = useCallback((serverId: string, toolName: string) => {
    setSession((prev) => ({
      ...prev,
      servers: prev.servers.map((s) => {
        if (s.server.id !== serverId) return s;

        const selectedTools = s.selectedTools.includes(toolName)
          ? s.selectedTools.filter((t) => t !== toolName)
          : [...s.selectedTools, toolName];

        return { ...s, selectedTools };
      }),
      updatedAt: Date.now(),
    }));
  }, []);

  const updateServerAuth = useCallback(
    (serverId: string, authConfig: PlaygroundServerConfig["authConfig"]) => {
      setSession((prev) => ({
        ...prev,
        servers: prev.servers.map((s) =>
          s.server.id === serverId ? { ...s, authConfig } : s
        ),
        updatedAt: Date.now(),
      }));
    },
    []
  );

  const updateConnectionMode = useCallback(
    (
      serverId: string,
      connectionMode: PlaygroundServerConfig["connectionMode"],
      localConfig?: PlaygroundServerConfig["localConfig"]
    ) => {
      setSession((prev) => ({
        ...prev,
        servers: prev.servers.map((s) =>
          s.server.id === serverId
            ? { ...s, connectionMode, localConfig: localConfig || s.localConfig }
            : s
        ),
        updatedAt: Date.now(),
      }));
    },
    []
  );

  const setModelConfig = useCallback((config: AIModelConfig) => {
    setSession((prev) => ({
      ...prev,
      modelConfig: config,
      updatedAt: Date.now(),
    }));
  }, []);

  const setAgentExecutionMode = useCallback((mode: AgentExecutionMode) => {
    setSession((prev) => ({
      ...prev,
      agentExecutionMode: mode,
      updatedAt: Date.now(),
    }));
  }, []);

  const sendMessage = useCallback(
    async (content: string, attachments?: Message["attachments"]) => {
      if (!content.trim() || isStreaming) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: content.trim(),
        timestamp: Date.now(),
        attachments,
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);

      // Create assistant message placeholder
      const assistantMessageId = crypto.randomUUID();
      const assistantMessage: Message = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        toolCalls: [],
      };

      setMessages((prev) => [...prev, assistantMessage]);

      try {
        // Choose endpoint based on agent execution mode
        const endpoint = session.agentExecutionMode === "proxy" 
          ? "/api/playground/chat-proxy" 
          : "/api/playground/chat";
        
        console.log(`[PlaygroundContext] Using ${session.agentExecutionMode} agent execution via ${endpoint}`);

        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: [...messages, userMessage],
            serverConfigs: session.servers,
            connections: session.servers, // For proxy endpoint compatibility
            modelConfig: session.modelConfig,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
          console.error(`[PlaygroundContext] Request failed:`, errorData);
          throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error("Response body is null");
        }

        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.trim()) continue;

            try {
              // Strip "data: " prefix if present (from SSE format)
              const jsonLine = line.startsWith("data: ") ? line.substring(6) : line;
              const chunk: StreamChunk = JSON.parse(jsonLine);
              
              // Debug log for all chunks
              console.log("[PlaygroundContext] Received chunk:", chunk.type, chunk);

              // Handle content/text chunks
              if ((chunk.type === "text" || chunk.type === "content") && chunk.content) {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMessageId
                      ? { ...msg, content: msg.content + chunk.content }
                      : msg
                  )
                );
              } else if (chunk.type === "tool_call" && chunk.toolCall) {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMessageId
                      ? {
                          ...msg,
                          toolCalls: [...(msg.toolCalls || []), chunk.toolCall!],
                        }
                      : msg
                  )
                );
              } else if (chunk.type === "tools" && chunk.toolCalls) {
                // Handle proxy format with array of tool calls
                const toolCallsArray = chunk.toolCalls;
                setMessages((prev) =>
                  prev.map((msg) => {
                    if (msg.id !== assistantMessageId) return msg;
                    
                    const updatedToolCalls = [...(msg.toolCalls || [])];
                    
                    for (const tc of toolCallsArray) {
                      const existingIndex = updatedToolCalls.findIndex(existing => existing.id === tc.id);
                      if (existingIndex >= 0) {
                        // Update existing tool call with result
                        updatedToolCalls[existingIndex] = {
                          ...updatedToolCalls[existingIndex],
                          status: tc.error ? "error" : (tc.result ? "success" : "running"),
                          result: tc.result,
                          error: tc.error,
                          duration: tc.duration,
                        };
                      } else {
                        // Add new tool call
                        updatedToolCalls.push({
                          id: tc.id,
                          toolName: tc.name,
                          serverName: tc.serverId,
                          serverId: tc.serverId,
                          arguments: tc.arguments,
                          timestamp: Date.now(),
                          status: tc.result ? "success" : (tc.error ? "error" : "running"),
                          result: tc.result,
                          error: tc.error,
                          duration: tc.duration,
                        });
                      }
                    }
                    
                    return {
                      ...msg,
                      toolCalls: updatedToolCalls,
                    };
                  })
                );
              } else if (chunk.type === "tool_result" && chunk.toolResult) {
                setMessages((prev) =>
                  prev.map((msg) => {
                    if (msg.id !== assistantMessageId) return msg;

                    return {
                      ...msg,
                      toolCalls: (msg.toolCalls || []).map((tc) =>
                        tc.id === chunk.toolResult!.toolCallId
                          ? {
                              ...tc,
                              status: chunk.toolResult!.error ? "error" : "success",
                              result: chunk.toolResult!.result,
                              error: chunk.toolResult!.error,
                            }
                          : tc
                      ),
                    };
                  })
                );
              } else if (chunk.type === "browser_tool_request" && chunk.browserToolRequest) {
                // Handle browser-side tool execution
                const request = chunk.browserToolRequest;
                console.log("[PlaygroundContext] Browser tool request:", request);

                // Find the server config
                const serverConfig = session.servers.find(s => s.server.id === request.serverId);
                
                if (serverConfig) {
                  // Execute tool via HybridMCPClientManager
                  const hybridManager = getHybridMCPManager();
                  
                  try {
                    // Add tool call to messages
                    setMessages((prev) =>
                      prev.map((msg) =>
                        msg.id === assistantMessageId
                          ? {
                              ...msg,
                              toolCalls: [
                                ...(msg.toolCalls || []),
                                {
                                  id: request.requestId,
                                  toolName: request.toolName,
                                  serverName: request.serverName,
                                  serverId: request.serverId,
                                  arguments: request.arguments,
                                  timestamp: Date.now(),
                                  status: "running",
                                },
                              ],
                            }
                          : msg
                      )
                    );

                    // First, ensure we're connected
                    console.log("[PlaygroundContext] Checking connection status for", request.serverId);
                    const connectionStatus = hybridManager.getConnectionStatus(serverConfig.server.id);
                    console.log("[PlaygroundContext] Connection status:", connectionStatus);
                    
                    if (connectionStatus !== "connected") {
                      console.log("[PlaygroundContext] Not connected, attempting to connect...");
                      console.log("[PlaygroundContext] Server config:", serverConfig);
                      try {
                        await hybridManager.connectClientSide(serverConfig);
                        console.log("[PlaygroundContext] Connection successful!");
                      } catch (connectError) {
                        console.error("[PlaygroundContext] Connection failed:", connectError);
                        throw connectError;
                      }
                    }

                    // Execute via browser client
                    console.log("[PlaygroundContext] Executing tool:", request.toolName);
                    const result = await hybridManager.callToolClientSide(
                      serverConfig.server.id,
                      request.toolName,
                      request.arguments
                    );

                    // Update tool call with result
                    setMessages((prev) =>
                      prev.map((msg) => {
                        if (msg.id !== assistantMessageId) return msg;

                        return {
                          ...msg,
                          toolCalls: (msg.toolCalls || []).map((tc) =>
                            tc.id === request.requestId
                              ? {
                                  ...tc,
                                  status: result.isError ? "error" : "success",
                                  result: result.content,
                                  error: result.isError ? result.content?.[0]?.text : undefined,
                                  duration: result.duration,
                                }
                              : tc
                          ),
                        };
                      })
                    );

                    console.log("[PlaygroundContext] Browser tool executed successfully:", result);
                    
                    // ✨ POST the result back to the server so the agent can receive it
                    try {
                      await fetch("/api/playground/tool-result", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          requestId: request.requestId,
                          result: result.content,
                          error: result.isError ? result.content?.[0]?.text : undefined,
                        }),
                      });
                      console.log("[PlaygroundContext] Tool result posted to server");
                    } catch (postError) {
                      console.error("[PlaygroundContext] Failed to post tool result:", postError);
                    }
                  } catch (error) {
                    console.error("[PlaygroundContext] Browser tool execution failed:", error);
                    
                    // Update tool call with error
                    setMessages((prev) =>
                      prev.map((msg) => {
                        if (msg.id !== assistantMessageId) return msg;

                        return {
                          ...msg,
                          toolCalls: (msg.toolCalls || []).map((tc) =>
                            tc.id === request.requestId
                              ? {
                                  ...tc,
                                  status: "error",
                                  error: error instanceof Error ? error.message : String(error),
                                }
                              : tc
                          ),
                        };
                      })
                    );
                  }
                }
              } else if (chunk.type === "error") {
                console.error("Stream error:", chunk.error);
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMessageId
                      ? {
                          ...msg,
                          content:
                            msg.content ||
                            `Error: ${chunk.error || "Unknown error"}`,
                        }
                      : msg
                  )
                );
              }
            } catch (e) {
              console.error("Failed to parse chunk:", line, e);
            }
          }
        }
      } catch (error) {
        console.error("Failed to send message:", error);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  content: `Error: ${
                    error instanceof Error ? error.message : "Failed to send message"
                  }`,
                }
              : msg
          )
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [isStreaming, messages, session.servers, session.modelConfig, session.agentExecutionMode]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return (
    <PlaygroundContext.Provider
      value={{
        session,
        isStreaming,
        addServer,
        removeServer,
        toggleServerEnabled,
        toggleTool,
        updateServerAuth,
        updateConnectionMode,
        setModelConfig,
        setAgentExecutionMode,
        sendMessage,
        clearMessages,
        messages,
      }}
    >
      {children}
    </PlaygroundContext.Provider>
  );
}

export function usePlayground() {
  const context = useContext(PlaygroundContext);
  if (!context) {
    throw new Error("usePlayground must be used within PlaygroundProvider");
  }
  return context;
}
