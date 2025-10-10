export interface SelectedTool {
  name: string;
  description: string;
  parameters: string[];
  example?: string;
  serverId: string;
  serverName: string;
}

export interface SelectedServer {
  serverId: string;
  serverName: string;
  tools: SelectedTool[];
  endpoint: string;
  isLocal: boolean;
}

export interface CustomServerConfig {
  id: string;
  userId: string; // User who created this server
  name: string;
  description: string;
  version: string;
  category: string;
  icon: string;
  color: string;
  selectedServers: SelectedServer[];
  selectedTools: SelectedTool[];
  deploymentConfig: {
    type: "local" | "remote";
    port: number;
    bridgePort: number;
    healthEndpoint: string;
    toolsEndpoint: string;
  };
  connectionModes: {
    websocket?: {
      enabled: boolean;
      port: number;
      endpoint: string;
      bridge?: string;
      description: string;
    };
    http?: {
      enabled: boolean;
      port: number;
      baseUrl?: string;
      healthEndpoint?: string;
      toolsEndpoint?: string;
      endpoint?: string;
      description: string;
    };
  };
  createdAt: Date;
  updatedAt: Date;
  status: "draft" | "generated" | "deployed" | "error";
  generatedFiles?: {
    serverFile: string;
    bridgeFile: string;
    configFile: string;
  };
}

export interface CustomServerRequest {
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  selectedServers: SelectedServer[];
  deploymentType: "local" | "remote";
  port: number;
}

export interface ToolMapping {
  toolName: string;
  originalName: string;
  serverId: string;
  serverEndpoint: string;
  isLocal: boolean;
}

export interface ProxyServerMetadata {
  name: string;
  description: string;
  version: string;
  tools: SelectedTool[];
  mappings: ToolMapping[];
  servers: SelectedServer[];
}
