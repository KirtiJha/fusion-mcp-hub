import { MCPServer } from "@/data/mcpServers";
import {
  WorkflowTemplate,
  CompositionServer,
  ServerCompatibility,
  CompositionAnalysis,
  ProjectProfile,
  WorkflowConnection,
  CompatibilityInfo,
  ConflictInfo,
  DependencyInfo,
  AnalysisIssue,
  ResourceUsage,
  ServerSynergy,
  ProjectType,
} from "@/types/composition";

class CompositionService {
  private templates: WorkflowTemplate[] = [];
  private compatibilityCache: Map<string, ServerCompatibility> = new Map();

  constructor() {
    this.initializeBuiltInTemplates();
  }

  // Initialize built-in workflow templates
  private initializeBuiltInTemplates() {
    this.templates = [
      {
        id: "bug-fix-pipeline",
        name: "Bug Fix Pipeline",
        description:
          "Complete workflow for bug identification, fixing, testing, and deployment",
        category: "Development",
        icon: "🐛",
        color: "from-red-500 to-orange-600",
        tags: ["development", "testing", "deployment", "collaboration"],
        servers: [
          {
            serverId: "salesforce-mcp-server",
            serverName: "Salesforce MCP Server",
            required: true,
            position: { x: 100, y: 100 },
            selectedTools: [
              "salesforce_query_records",
              "salesforce_create_case",
              "salesforce_update_record",
            ],
            alias: "Issue Tracker",
          },
          {
            serverId: "developer-mcp-server",
            serverName: "Developer MCP Server",
            required: true,
            position: { x: 300, y: 100 },
            selectedTools: ["analyze_code", "run_tests", "generate_docs"],
            alias: "Code Analysis",
          },
          {
            serverId: "devops-mcp-server",
            serverName: "DevOps MCP Server",
            required: false,
            position: { x: 500, y: 100 },
            selectedTools: [
              "deploy_to_staging",
              "run_smoke_tests",
              "promote_to_prod",
            ],
            alias: "Deployment",
          },
        ],
        connections: [
          {
            id: "bug-to-analysis",
            sourceServerId: "salesforce-mcp-server",
            targetServerId: "developer-mcp-server",
            sourceTool: "salesforce_query_records",
            targetTool: "analyze_code",
            dataMapping: [
              {
                sourceField: "bug_description",
                targetField: "analysis_context",
              },
              { sourceField: "affected_files", targetField: "target_files" },
            ],
          },
          {
            id: "analysis-to-deploy",
            sourceServerId: "developer-mcp-server",
            targetServerId: "devops-mcp-server",
            sourceTool: "run_tests",
            targetTool: "deploy_to_staging",
            dataMapping: [
              { sourceField: "test_results", targetField: "deployment_config" },
            ],
            condition: { type: "success" },
          },
        ],
        estimatedTime: "15-30 minutes",
        complexity: "intermediate",
        useCases: [
          "Critical bug fixes",
          "Production incident response",
          "Quality assurance workflows",
        ],
        popularity: 85,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "feature-development",
        name: "Feature Development Workflow",
        description:
          "End-to-end feature development from planning to deployment",
        category: "Development",
        icon: "🚀",
        color: "from-blue-500 to-purple-600",
        tags: ["development", "planning", "testing", "documentation"],
        servers: [
          {
            serverId: "business-mcp-server",
            serverName: "Business MCP Server",
            required: true,
            position: { x: 50, y: 150 },
            selectedTools: [
              "create_user_story",
              "estimate_effort",
              "track_progress",
            ],
            alias: "Project Planning",
          },
          {
            serverId: "developer-mcp-server",
            serverName: "Developer MCP Server",
            required: true,
            position: { x: 250, y: 150 },
            selectedTools: ["scaffold_code", "generate_tests", "code_review"],
            alias: "Development",
          },
          {
            serverId: "carbon-mcp-server",
            serverName: "Carbon Design MCP Server",
            required: false,
            position: { x: 450, y: 150 },
            selectedTools: [
              "create_component",
              "validate_design",
              "generate_styles",
            ],
            alias: "UI Components",
          },
        ],
        connections: [
          {
            id: "planning-to-dev",
            sourceServerId: "business-mcp-server",
            targetServerId: "developer-mcp-server",
            sourceTool: "create_user_story",
            targetTool: "scaffold_code",
            dataMapping: [
              { sourceField: "requirements", targetField: "code_spec" },
              { sourceField: "acceptance_criteria", targetField: "test_spec" },
            ],
          },
        ],
        estimatedTime: "2-4 hours",
        complexity: "advanced",
        useCases: [
          "New feature development",
          "UI/UX implementation",
          "MVP creation",
        ],
        popularity: 92,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "data-pipeline",
        name: "Data Processing Pipeline",
        description:
          "Automated data extraction, transformation, and analysis workflow",
        category: "Data Science",
        icon: "📊",
        color: "from-green-500 to-teal-600",
        tags: ["data", "analytics", "automation", "reporting"],
        servers: [
          {
            serverId: "milvus-mcp-server",
            serverName: "Milvus Vector Database",
            required: true,
            position: { x: 100, y: 200 },
            selectedTools: [
              "create_collection",
              "insert_vectors",
              "search_similar",
            ],
            alias: "Vector Storage",
          },
          {
            serverId: "business-mcp-server",
            serverName: "Business MCP Server",
            required: true,
            position: { x: 300, y: 200 },
            selectedTools: [
              "generate_report",
              "create_dashboard",
              "send_insights",
            ],
            alias: "Reporting",
          },
        ],
        connections: [
          {
            id: "data-to-report",
            sourceServerId: "milvus-mcp-server",
            targetServerId: "business-mcp-server",
            sourceTool: "search_similar",
            targetTool: "generate_report",
            dataMapping: [
              { sourceField: "search_results", targetField: "data_source" },
            ],
          },
        ],
        estimatedTime: "45-90 minutes",
        complexity: "intermediate",
        useCases: [
          "Data analysis workflows",
          "ML model training",
          "Business intelligence",
        ],
        popularity: 78,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "devops-deployment",
        name: "DevOps Deployment Pipeline",
        description: "Comprehensive CI/CD pipeline with testing and monitoring",
        category: "DevOps",
        icon: "⚙️",
        color: "from-orange-500 to-red-600",
        tags: ["devops", "deployment", "monitoring", "automation"],
        servers: [
          {
            serverId: "devops-mcp-server",
            serverName: "DevOps MCP Server",
            required: true,
            position: { x: 150, y: 250 },
            selectedTools: ["build_app", "run_tests", "deploy_production"],
            alias: "Deployment Engine",
          },
          {
            serverId: "admin-mcp-server",
            serverName: "Admin MCP Server",
            required: true,
            position: { x: 350, y: 250 },
            selectedTools: ["monitor_health", "check_logs", "send_alerts"],
            alias: "Monitoring",
          },
        ],
        connections: [
          {
            id: "deploy-to-monitor",
            sourceServerId: "devops-mcp-server",
            targetServerId: "admin-mcp-server",
            sourceTool: "deploy_production",
            targetTool: "monitor_health",
            dataMapping: [
              { sourceField: "deployment_info", targetField: "monitor_config" },
            ],
            condition: { type: "success" },
          },
        ],
        estimatedTime: "30-60 minutes",
        complexity: "advanced",
        useCases: [
          "Production deployments",
          "Infrastructure automation",
          "System monitoring",
        ],
        popularity: 88,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
    ];
  }

  // Get all workflow templates
  getWorkflowTemplates(): WorkflowTemplate[] {
    return this.templates.sort((a, b) => b.popularity - a.popularity);
  }

  // Get templates by category
  getTemplatesByCategory(category: string): WorkflowTemplate[] {
    return this.templates.filter((t) => t.category === category);
  }

  // Get template by ID
  getTemplate(id: string): WorkflowTemplate | undefined {
    return this.templates.find((t) => t.id === id);
  }

  // Analyze server compatibility
  async analyzeCompatibility(
    serverIds: string[],
    servers: MCPServer[]
  ): Promise<CompositionAnalysis> {
    const selectedServers = servers.filter((s) => serverIds.includes(s.id));

    const analysis: CompositionAnalysis = {
      servers: serverIds,
      compatibility: await this.checkCompatibility(selectedServers),
      performance: await this.estimatePerformance(selectedServers),
      security: await this.assessSecurity(selectedServers),
    };

    return analysis;
  }

  // Check server compatibility
  private async checkCompatibility(servers: MCPServer[]) {
    const issues: AnalysisIssue[] = [];
    const recommendations: string[] = [];
    let score = 100;

    // Check for port conflicts
    const usedPorts = new Set<number>();
    for (const server of servers) {
      const ports = this.getServerPorts(server);
      for (const port of ports) {
        if (usedPorts.has(port)) {
          issues.push({
            type: "error",
            message: `Port conflict detected: ${port} is used by multiple servers`,
            serverIds: [server.id],
            resolution: "Configure different ports for conflicting servers",
          });
          score -= 20;
        }
        usedPorts.add(port);
      }
    }

    // Check for tool overlaps
    const toolMap = new Map<string, string[]>();
    for (const server of servers) {
      for (const tool of server.tools) {
        if (!toolMap.has(tool.name)) {
          toolMap.set(tool.name, []);
        }
        toolMap.get(tool.name)!.push(server.id);
      }
    }

    for (const [toolName, serverIds] of toolMap) {
      if (serverIds.length > 1) {
        issues.push({
          type: "warning",
          message: `Tool overlap: "${toolName}" exists in multiple servers`,
          serverIds,
          resolution:
            "Consider using only one server with this tool to avoid conflicts",
        });
        score -= 5;
      }
    }

    // Generate recommendations
    if (servers.length > 1) {
      recommendations.push(
        "Consider creating a custom workflow template for this server combination"
      );
    }

    if (servers.some((s) => s.category === "Salesforce Management")) {
      recommendations.push(
        "Ensure Salesforce credentials are properly configured for all team members"
      );
    }

    return {
      score: Math.max(0, score),
      issues,
      recommendations,
    };
  }

  // Estimate performance impact
  private async estimatePerformance(
    servers: MCPServer[]
  ): Promise<CompositionAnalysis["performance"]> {
    const baseLatency = 100; // ms
    const perServerLatency = 50; // ms per server
    const estimatedLatency = baseLatency + servers.length * perServerLatency;

    const resourceUsage: ResourceUsage = {
      cpu: servers.length * 15, // 15% per server
      memory: servers.length * 128, // 128MB per server
      network: servers.length * 5, // 5Mbps per server
      ports: servers.flatMap((s) => this.getServerPorts(s)),
    };

    const bottlenecks: string[] = [];
    if (resourceUsage.cpu > 80) {
      bottlenecks.push(
        "High CPU usage expected - consider reducing concurrent servers"
      );
    }
    if (resourceUsage.memory > 1024) {
      bottlenecks.push("High memory usage - ensure adequate system resources");
    }

    return {
      estimatedLatency,
      resourceUsage,
      bottlenecks,
    };
  }

  // Assess security implications
  private async assessSecurity(servers: MCPServer[]) {
    let riskLevel: "low" | "medium" | "high" = "low";
    const concerns: string[] = [];
    const recommendations: string[] = [];

    // Check for high-risk server combinations
    const hasExternalAPI = servers.some(
      (s) =>
        s.category.includes("Salesforce") ||
        s.category.includes("API") ||
        s.tools.some((t) => t.name.includes("external"))
    );

    const hasFileSystem = servers.some((s) =>
      s.tools.some((t) => t.name.includes("file") || t.name.includes("write"))
    );

    if (hasExternalAPI && hasFileSystem) {
      riskLevel = "high";
      concerns.push(
        "Combination of external API access and file system operations"
      );
      recommendations.push(
        "Implement strict input validation and access controls"
      );
    } else if (hasExternalAPI) {
      riskLevel = "medium";
      concerns.push("External API access requires credential management");
      recommendations.push("Use environment variables for API credentials");
    }

    return {
      riskLevel,
      concerns,
      recommendations,
    };
  }

  // Get server compatibility info
  async getServerCompatibility(
    serverId: string,
    allServers: MCPServer[]
  ): Promise<ServerCompatibility> {
    if (this.compatibilityCache.has(serverId)) {
      return this.compatibilityCache.get(serverId)!;
    }

    const server = allServers.find((s) => s.id === serverId);
    if (!server) {
      throw new Error(`Server ${serverId} not found`);
    }

    const compatibleServers: CompatibilityInfo[] = [];
    const conflicts: ConflictInfo[] = [];
    const dependencies: DependencyInfo[] = [];

    for (const otherServer of allServers) {
      if (otherServer.id === serverId) continue;

      const compatibility = this.calculateServerCompatibility(
        server,
        otherServer
      );

      if (compatibility.score > 70) {
        compatibleServers.push(compatibility);
      }

      // Check for conflicts
      const conflict = this.detectConflicts(server, otherServer);
      if (conflict) {
        conflicts.push(conflict);
      }

      // Check for dependencies
      const dependency = this.detectDependencies(server, otherServer);
      if (dependency) {
        dependencies.push(dependency);
      }
    }

    const result: ServerCompatibility = {
      serverId,
      compatibleServers: compatibleServers.sort((a, b) => b.score - a.score),
      conflicts,
      dependencies,
    };

    this.compatibilityCache.set(serverId, result);
    return result;
  }

  // Calculate compatibility score between two servers
  private calculateServerCompatibility(
    server1: MCPServer,
    server2: MCPServer
  ): CompatibilityInfo {
    let score = 50; // Base compatibility
    const synergies: ServerSynergy[] = [];
    const commonUseCases: string[] = [];

    // Category synergy
    if (this.getCategoryCompatibility(server1.category, server2.category)) {
      score += 20;
    }

    // Tool synergy analysis
    const toolSynergies = this.findToolSynergies(server1, server2);
    score += toolSynergies.length * 10;
    synergies.push(...toolSynergies);

    // Common use cases
    const commonCases = server1.useCases.filter((uc) =>
      server2.useCases.includes(uc)
    );
    commonUseCases.push(...commonCases);
    score += commonCases.length * 5;

    // Feature compatibility
    const compatibleFeatures = this.findCompatibleFeatures(server1, server2);
    score += compatibleFeatures * 5;

    return {
      serverId: server2.id,
      serverName: server2.name,
      reason: this.generateCompatibilityReason(server1, server2, synergies),
      score: Math.min(100, score),
      commonUseCases,
      synergies,
    };
  }

  // Detect conflicts between servers
  private detectConflicts(
    server1: MCPServer,
    server2: MCPServer
  ): ConflictInfo | null {
    // Port conflicts
    const ports1 = this.getServerPorts(server1);
    const ports2 = this.getServerPorts(server2);
    const portOverlap = ports1.filter((p) => ports2.includes(p));

    if (portOverlap.length > 0) {
      return {
        serverId: server2.id,
        serverName: server2.name,
        conflictType: "port",
        description: `Port conflict on: ${portOverlap.join(", ")}`,
        severity: "high",
        resolution: "Configure different ports for one of the servers",
      };
    }

    // Tool overlap conflicts
    const tools1 = new Set(server1.tools.map((t) => t.name));
    const tools2 = new Set(server2.tools.map((t) => t.name));
    const toolOverlap = [...tools1].filter((t) => tools2.has(t));

    if (toolOverlap.length > 3) {
      // More than 3 overlapping tools
      return {
        serverId: server2.id,
        serverName: server2.name,
        conflictType: "tool_overlap",
        description: `Significant tool overlap: ${toolOverlap.length} duplicate tools`,
        severity: "medium",
        resolution:
          "Consider using only one of these servers to avoid redundancy",
      };
    }

    return null;
  }

  // Detect dependencies between servers
  private detectDependencies(
    server1: MCPServer,
    server2: MCPServer
  ): DependencyInfo | null {
    // Check if server1 tools reference server2 capabilities
    const hasDataDependency = server1.tools.some(
      (tool) =>
        tool.description
          .toLowerCase()
          .includes(server2.category.toLowerCase()) ||
        tool.description.toLowerCase().includes(server2.name.toLowerCase())
    );

    if (hasDataDependency) {
      return {
        serverId: server2.id,
        serverName: server2.name,
        dependencyType: "recommended",
        reason: `${server1.name} tools can benefit from ${server2.name} data`,
      };
    }

    return null;
  }

  // Helper methods
  private getServerPorts(server: MCPServer): number[] {
    const ports: number[] = [];

    if (server.connectionModes?.websocket?.port) {
      ports.push(server.connectionModes.websocket.port);
    }

    if (server.connectionModes?.http?.port) {
      ports.push(server.connectionModes.http.port);
    }

    return ports;
  }

  private getCategoryCompatibility(cat1: string, cat2: string): boolean {
    const compatibleCategories = new Map([
      [
        "Salesforce Management",
        ["Business Applications", "API Clients", "DevOps"],
      ],
      [
        "Business Applications",
        ["Salesforce Management", "Analytics", "API Clients"],
      ],
      ["DevOps", ["Development Tools", "Monitoring", "Deployment"]],
      ["Development Tools", ["DevOps", "API Clients", "Testing"]],
      ["Data Integration", ["Analytics", "Business Applications", "Databases"]],
      [
        "API Clients",
        ["Salesforce Management", "Business Applications", "Data Integration"],
      ],
    ]);

    return compatibleCategories.get(cat1)?.includes(cat2) || false;
  }

  private findToolSynergies(
    server1: MCPServer,
    server2: MCPServer
  ): ServerSynergy[] {
    const synergies: ServerSynergy[] = [];

    // Example synergy detection logic
    const server1Tools = server1.tools.map((t) => t.name.toLowerCase());
    const server2Tools = server2.tools.map((t) => t.name.toLowerCase());

    // Data flow synergies
    if (
      server1Tools.some((t) => t.includes("create") || t.includes("update")) &&
      server2Tools.some((t) => t.includes("query") || t.includes("read"))
    ) {
      synergies.push({
        description: "Data creation and retrieval workflow",
        tools: [
          {
            source:
              server1.tools.find((t) => t.name.includes("create"))?.name || "",
            target:
              server2.tools.find((t) => t.name.includes("query"))?.name || "",
          },
        ],
        benefit: "Seamless data flow from creation to analysis",
      });
    }

    return synergies;
  }

  private findCompatibleFeatures(
    server1: MCPServer,
    server2: MCPServer
  ): number {
    const features1 = new Set(server1.features.map((f) => f.toLowerCase()));
    const features2 = new Set(server2.features.map((f) => f.toLowerCase()));

    let compatible = 0;
    for (const feature of features1) {
      if (features2.has(feature)) {
        compatible++;
      }
    }

    return compatible;
  }

  private generateCompatibilityReason(
    server1: MCPServer,
    server2: MCPServer,
    synergies: ServerSynergy[]
  ): string {
    if (synergies.length > 0) {
      return `Strong workflow synergy: ${synergies[0].description}`;
    }

    if (this.getCategoryCompatibility(server1.category, server2.category)) {
      return `Category compatibility: ${server1.category} works well with ${server2.category}`;
    }

    return "Basic compatibility based on common use cases";
  }

  // Project profile management
  async createProjectProfile(
    name: string,
    description: string,
    type: ProjectType,
    servers: CompositionServer[]
  ): Promise<ProjectProfile> {
    const profile: ProjectProfile = {
      id: `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      type,
      servers,
      workflows: [],
      environment: "development",
      team: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      configFile: this.generateMCPConfig(servers),
    };

    return profile;
  }

  // Generate .mcprc configuration file
  private generateMCPConfig(servers: CompositionServer[]): string {
    const config = {
      mcpServers: servers.reduce((acc, server) => {
        acc[server.alias || server.serverName] = {
          command: "node",
          args: [`${server.serverId}-bridge.js`],
          env: {
            SERVER_ID: server.serverId,
            SELECTED_TOOLS: server.selectedTools.join(","),
          },
        };
        return acc;
      }, {} as Record<string, unknown>),
    };

    return JSON.stringify(config, null, 2);
  }

  // Workflow template creation
  async createCustomTemplate(
    name: string,
    description: string,
    category: string,
    servers: CompositionServer[],
    connections: WorkflowConnection[]
  ): Promise<WorkflowTemplate> {
    const template: WorkflowTemplate = {
      id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      category,
      icon: "🔧",
      color: "from-gray-500 to-gray-600",
      tags: [category.toLowerCase(), "custom"],
      servers,
      connections,
      estimatedTime: this.estimateWorkflowTime(servers),
      complexity: this.calculateComplexity(servers, connections),
      useCases: [],
      popularity: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: "user",
      isOfficial: false,
    };

    this.templates.push(template);
    return template;
  }

  private estimateWorkflowTime(servers: CompositionServer[]): string {
    const baseTime = 5; // minutes
    const timePerServer = 10; // minutes per server
    const totalMinutes = baseTime + servers.length * timePerServer;

    if (totalMinutes < 60) {
      return `${totalMinutes} minutes`;
    } else {
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      return `${hours}h ${minutes}m`;
    }
  }

  private calculateComplexity(
    servers: CompositionServer[],
    connections: WorkflowConnection[]
  ): "beginner" | "intermediate" | "advanced" {
    const serverCount = servers.length;
    const connectionCount = connections.length;
    const hasConditions = connections.some((c) => c.condition);

    if (serverCount <= 2 && connectionCount <= 1 && !hasConditions) {
      return "beginner";
    } else if (serverCount <= 4 && connectionCount <= 3) {
      return "intermediate";
    } else {
      return "advanced";
    }
  }
}

export const compositionService = new CompositionService();
