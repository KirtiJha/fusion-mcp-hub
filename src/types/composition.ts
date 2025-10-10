// Smart Server Composition Engine Types

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  tags: string[];
  servers: CompositionServer[];
  connections: WorkflowConnection[];
  estimatedTime: string;
  complexity: "beginner" | "intermediate" | "advanced";
  useCases: string[];
  popularity?: number; // Optional - not used in UI
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  createdByName?: string;
  createdByEmail?: string;
  isOfficial: boolean;
}

export interface CompositionServer {
  serverId: string;
  serverName: string;
  required: boolean;
  position: { x: number; y: number };
  config?: Record<string, unknown>;
  selectedTools: string[];
  alias?: string; // User-friendly name for this instance
}

export interface WorkflowConnection {
  id: string;
  sourceServerId: string;
  targetServerId: string;
  sourceTool: string;
  targetTool: string;
  dataMapping: DataMapping[];
  condition?: WorkflowCondition;
  delay?: number; // milliseconds
}

export interface DataMapping {
  sourceField: string;
  targetField: string;
  transform?: string; // JavaScript expression for data transformation
}

export interface WorkflowCondition {
  type: "success" | "error" | "always" | "custom";
  expression?: string; // JavaScript boolean expression
}

export interface ServerCompatibility {
  serverId: string;
  compatibleServers: CompatibilityInfo[];
  conflicts: ConflictInfo[];
  dependencies: DependencyInfo[];
}

export interface CompatibilityInfo {
  serverId: string;
  serverName: string;
  reason: string;
  score: number; // 0-100
  commonUseCases: string[];
  synergies: ServerSynergy[];
}

export interface ConflictInfo {
  serverId: string;
  serverName: string;
  conflictType: "port" | "dependency" | "tool_overlap" | "resource";
  description: string;
  severity: "low" | "medium" | "high";
  resolution?: string;
}

export interface DependencyInfo {
  serverId: string;
  serverName: string;
  dependencyType: "required" | "optional" | "recommended";
  reason: string;
}

export interface ServerSynergy {
  description: string;
  tools: { source: string; target: string }[];
  benefit: string;
}

export interface CompositionAnalysis {
  servers: string[];
  compatibility: {
    score: number;
    issues: AnalysisIssue[];
    recommendations: string[];
  };
  performance: {
    estimatedLatency: number;
    resourceUsage: ResourceUsage;
    bottlenecks: string[];
  };
  security: {
    riskLevel: "low" | "medium" | "high";
    concerns: string[];
    recommendations: string[];
  };
}

export interface AnalysisIssue {
  type: "error" | "warning" | "info";
  message: string;
  serverIds: string[];
  resolution?: string;
}

export interface ResourceUsage {
  cpu: number; // percentage
  memory: number; // MB
  network: number; // Mbps
  ports: number[];
}

export interface ProjectProfile {
  id: string;
  name: string;
  description: string;
  type: ProjectType;
  servers: CompositionServer[];
  workflows: string[];
  environment: "development" | "staging" | "production";
  team: string[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  configFile?: string;
  userId: string; // User who created this profile
  userName?: string; // User's display name
  userEmail?: string; // User's email
}

export type ProjectType =
  | "web_frontend"
  | "web_backend"
  | "fullstack"
  | "mobile"
  | "data_science"
  | "devops"
  | "api_integration"
  | "automation"
  | "enterprise"
  | "custom";

export interface TeamSync {
  teamId: string;
  profiles: ProjectProfile[];
  sharedTemplates: WorkflowTemplate[];
  members: TeamMember[];
  lastSync: Date;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "admin" | "developer" | "viewer";
  activeProfiles: string[];
}

// UI State Types
export interface CompositionUIState {
  selectedServers: CompositionServer[];
  currentTemplate?: WorkflowTemplate;
  analysisResults?: CompositionAnalysis;
  isAnalyzing: boolean;
  viewMode: "grid" | "flow" | "list";
  filters: CompositionFilters;
  searchQuery: string;
}

export interface CompositionFilters {
  categories: string[];
  complexity: string[];
  tags: string[];
  popularity: { min: number; max: number };
  official: boolean;
}

// API Response Types
export interface CompositionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface WorkflowExecutionResult {
  workflowId: string;
  status: "success" | "error" | "partial";
  results: StepResult[];
  totalTime: number;
  errors: ExecutionError[];
}

export interface StepResult {
  serverId: string;
  toolName: string;
  status: "success" | "error" | "skipped";
  result?: unknown;
  error?: string;
  executionTime: number;
}

export interface ExecutionError {
  serverId: string;
  toolName: string;
  error: string;
  code: string;
  severity: "low" | "medium" | "high";
}
