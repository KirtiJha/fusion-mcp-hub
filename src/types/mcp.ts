// MCP Protocol Types
export interface MCPConnection {
  id: string;
  serverId: string;
  status: "connecting" | "connected" | "disconnected" | "error";
  endpoint?: string;
  lastConnected?: Date;
  error?: string;
}

export interface MCPToolParameter {
  name: string;
  type: "string" | "number" | "boolean" | "array" | "object";
  description?: string;
  required?: boolean;
  default?: string | number | boolean | string[] | Record<string, unknown>;
  enum?: string[];
  properties?: Record<string, MCPToolParameter>;
  items?: MCPToolParameter;
}

export interface MCPToolSchema {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, MCPToolParameter>;
    required?: string[];
  };
}

export interface MCPToolResponse {
  content: Array<{
    type: string;
    text?: string;
    data?: Record<string, unknown> | string | number | boolean;
  }>;
  isError: boolean;
  timestamp: Date;
  executionTime?: number;
}

export interface MCPToolExecution {
  id: string;
  toolName: string;
  parameters: Record<
    string,
    string | number | boolean | string[] | Record<string, unknown>
  >;
  response?: MCPToolResponse;
  status: "pending" | "success" | "error";
  timestamp: Date;
  error?: string;
}

export interface MCPServerCapabilities {
  tools?: boolean;
  resources?: boolean;
  prompts?: boolean;
  sampling?: boolean;
}

export interface MCPServerInfo {
  name: string;
  version: string;
  capabilities: MCPServerCapabilities;
  tools: MCPToolSchema[];
}
