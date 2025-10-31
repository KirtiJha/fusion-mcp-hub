import { MCPServer } from "./community";

// Playground Message Types
export type MessageRole = "user" | "assistant" | "system";

export interface ToolCall {
  id: string;
  toolName: string;
  serverName: string;
  serverId: string;
  arguments: Record<string, unknown>;
  timestamp: number;
  status: "pending" | "running" | "success" | "error";
  result?: unknown;
  error?: string;
  duration?: number;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  toolCalls?: ToolCall[];
  attachments?: FileAttachment[];
}

export interface FileAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  content?: string; // base64 or text content
  url?: string;
}

// Connection mode for playground
export type PlaygroundConnectionMode = "server-side" | "client-side" | "proxy";

// Server Configuration for Playground
export interface PlaygroundServerConfig {
  server: MCPServer;
  enabled: boolean;
  selectedTools: string[]; // Tool names that are enabled
  authConfig?: {
    type: "apiKey" | "oauth" | "basic" | "custom";
    apiKey?: string;
    credentials?: Record<string, string>;
  };
  connectionStatus: "disconnected" | "connecting" | "connected" | "error";
  connectionMode: PlaygroundConnectionMode; // How to connect to this server
  localConfig?: {
    // For local servers
    port?: number;
    endpoint?: string;
    proxyUrl?: string; // ws://localhost:8080 for proxy mode
    corsEnabled?: boolean;
  };
  error?: string;
}

// AI Model Configuration
export interface AIModelConfig {
  provider: "watsonx" | "openai" | "anthropic" | "custom";
  modelId: string;
  modelName: string;
  endpoint?: string;
  apiKey?: string;
  projectId?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream?: boolean;
}

// Agent Execution Mode
export type AgentExecutionMode = "local" | "proxy";

// Playground Session
export interface PlaygroundSession {
  id: string;
  name: string;
  messages: Message[];
  servers: PlaygroundServerConfig[];
  modelConfig: AIModelConfig;
  agentExecutionMode?: AgentExecutionMode; // Where to run the agent
  createdAt: number;
  updatedAt: number;
}

// Streaming Response Types
export interface StreamChunk {
  type: "text" | "content" | "tool_call" | "tools" | "tool_result" | "error" | "done" | "browser_tool_request" | "browser_tool_response";
  content?: string;
  toolCall?: ToolCall;
  toolCalls?: Array<{
    id: string;
    name: string;
    serverId: string;
    arguments: Record<string, unknown>;
    result?: unknown;
    error?: string;
    duration?: number;
  }>;
  toolResult?: {
    toolCallId: string;
    result: unknown;
    error?: string;
  };
  error?: string;
  // For browser-side tool execution
  browserToolRequest?: {
    requestId: string;
    serverId: string;
    serverName: string;
    toolName: string;
    arguments: Record<string, unknown>;
  };
  browserToolResponse?: {
    requestId: string;
    result: unknown;
    error?: string;
  };
}

// Available AI Models
export const AVAILABLE_MODELS: AIModelConfig[] = [
  {
    provider: "watsonx",
    modelId: "ibm/granite-4-h-small",
    modelName: "Granite 4 (WatsonX)",
    temperature: 0.7,
    maxTokens: 4096,
    stream: true,
  },
  {
    provider: "watsonx",
    modelId: "meta-llama/llama-4-maverick-17b-128e-instruct-fp8",
    modelName: "Llama 4 Maverick (WatsonX)",
    temperature: 0.7,
    maxTokens: 8000,
    stream: true,
  },
  {
    provider: "watsonx",
    modelId: "meta-llama/llama-3-3-70b-instruct",
    modelName: "Llama 3.3 70B (WatsonX)",
    temperature: 0.7,
    maxTokens: 4096,
    stream: true,
  },
  {
    provider: "watsonx",
    modelId: "ibm/granite-3-3-8b-instruct",
    modelName: "Granite 3.3 8B (WatsonX)",
    temperature: 0.7,
    maxTokens: 4096,
    stream: true,
  },
  {
    provider: "openai",
    modelId: "gpt-4o",
    modelName: "GPT-4o",
    temperature: 0.7,
    maxTokens: 4096,
    stream: true,
  },
  {
    provider: "openai",
    modelId: "gpt-4o-mini",
    modelName: "GPT-4o Mini",
    temperature: 0.7,
    maxTokens: 4096,
    stream: true,
  },
  {
    provider: "anthropic",
    modelId: "claude-3-5-sonnet-20241022",
    modelName: "Claude 3.5 Sonnet",
    temperature: 0.7,
    maxTokens: 4096,
    stream: true,
  },
];
