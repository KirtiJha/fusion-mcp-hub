import { ObjectId } from "mongodb";

export interface Tool {
  name: string;
  description: string;
  parameters: string[];
  example?: string;
}

export interface SetupStep {
  step: number;
  title: string;
  description: string;
  code?: string;
}

export interface ConfigurationJSON {
  local?: {
    prerequisites?: string; // Instructions before installation
    configJson: string; // The actual JSON config for mcpServers
    notes?: string; // Additional notes or environment variables
  };
  remote?: {
    prerequisites?: string; // Instructions for remote setup
    configJson: string; // The actual JSON config for remote connection
    notes?: string; // Additional notes
  };
}

export interface ServerAuthor {
  name: string;
  email?: string;
  githubUsername?: string;
  avatarUrl?: string;
}

export interface ValidationResults {
  schemaValid: boolean;
  githubAccessible: boolean;
  npmPackageExists: boolean;
  errors: string[];
  warnings: string[];
}

// Hosting types
export type HostingType = "local" | "remote" | "both";

// Remote server configuration
export interface RemoteServerConfig {
  port: number;
  healthEndpoint: string;
  environmentVariables: Record<string, string>;
  dockerImage?: string;
  resourceRequirements?: {
    cpu: string;
    memory: string;
  };
  endpoints?: {
    websocket?: string;
    http?: string;
  };
}

// Database document interfaces
export interface MCPServerDocument {
  _id: ObjectId;
  id: string;
  name: string;
  description: string;
  version: string;
  language: string;
  category: string;
  icon: string;
  color: string;
  githubUrl?: string;
  npmPackage?: string;
  defaultEndpoint?: string;
  httpEndpoint?: string;
  websocketEndpoint?: string;
  supportsHttp?: boolean;
  supportsWebSocket?: boolean;
  authHeader?: string; // Custom auth header name (e.g., "CONTEXT7_API_KEY", defaults to "Authorization")

  // Hosting configuration
  hostingType?: HostingType;
  remoteConfig?: RemoteServerConfig;
  isHosted?: boolean; // Whether the server is currently deployed and accessible

  // Connection modes
  connectionModes?: {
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
      endpoint?: string;
      baseUrl?: string;
      healthEndpoint?: string;
      toolsEndpoint?: string;
      description: string;
    };
  };

  // Community fields
  status: "pending" | "approved" | "rejected" | "archived";
  submittedBy: string;
  submittedAt: Date;
  approvedBy?: string;
  approvedAt?: Date;

  // Statistics
  downloadCount: number;
  viewCount: number;
  ratingAvg: number;
  ratingCount: number;
  lastUpdated: Date;

  // Server details
  tools: Tool[];
  features: string[];
  useCases: string[];
  setupInstructions: SetupStep[];
  
  // Configuration JSON for local and remote
  configurationJson?: ConfigurationJSON;

  // Metadata
  tags: string[];
  license?: string;
  author: ServerAuthor;
}

export interface ServerSubmissionDocument {
  _id: ObjectId;
  submissionId: string;
  serverData: Partial<MCPServerDocument>;
  submissionType: "ui" | "cli" | "api";
  status: "pending" | "approved" | "rejected" | "needs_changes";
  submittedBy: string;
  submittedAt: Date;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  validationResults: ValidationResults;
}

export interface ServerRatingDocument {
  _id: ObjectId;
  serverId: string;
  userId: string;
  rating: number;
  comment?: string;
  helpful: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ServerAnalyticsDocument {
  _id: ObjectId;
  serverId: string;
  date: Date;
  views: number;
  downloads: number;
  testRuns: number;
  uniqueUsers: number;
  popularTools: { name: string; usage: number }[];
}

export interface ServerCategoryDocument {
  _id: ObjectId;
  name: string;
  description: string;
  icon: string;
  color: string;
  serverCount: number;
  isActive: boolean;
}

// Frontend interfaces (without MongoDB-specific fields)
export type MCPServer = Omit<MCPServerDocument, "_id">;

export type ServerSubmission = Omit<ServerSubmissionDocument, "_id">;

export type ServerRating = Omit<ServerRatingDocument, "_id">;

export type ServerAnalytics = Omit<ServerAnalyticsDocument, "_id">;

export type ServerCategory = Omit<ServerCategoryDocument, "_id">;

// Form interfaces
export interface ServerSubmissionForm {
  name: string;
  description: string;
  version: string;
  language: string;
  category: string;
  icon: string;
  color: string;
  githubUrl: string;
  npmPackage: string;
  defaultEndpoint: string;
  features: string[];
  useCases: string[];
  tools: Omit<Tool, "example">[];
  setupInstructions: SetupStep[];
  tags: string[];
  license: string;
  author: ServerAuthor;
}

// API Response interfaces
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  count?: number;
}

export interface ServerFilters {
  category?: string;
  language?: string;
  search?: string;
  sortBy?: "popularity" | "rating" | "recent" | "alphabetical";
  status?: "pending" | "approved" | "rejected" | "archived";
  limit?: number;
  skip?: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
