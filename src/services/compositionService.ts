import { MCPServer } from "@/types/community";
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
          "Complete workflow for bug identification, fixing, testing, and deployment using Salesforce and DevOps servers",
        category: "Development",
        icon: "🐛",
        color: "from-red-500 to-orange-600",
        tags: ["development", "testing", "deployment", "salesforce"],
        servers: [
          {
            serverId: "salesforce-mcp-server",
            serverName: "Salesforce MCP Server",
            required: true,
            position: { x: 100, y: 100 },
            selectedTools: [
              "salesforce_query_records",
              "salesforce_dml_records",
              "salesforce_search_all",
            ],
            alias: "Issue Tracker",
          },
          {
            serverId: "salesforce-developer-mcp-server",
            serverName: "Salesforce Developer MCP Server",
            required: true,
            position: { x: 300, y: 100 },
            selectedTools: [
              "salesforce_read_apex",
              "salesforce_write_apex",
              "salesforce_execute_anonymous",
            ],
            alias: "Code Development",
          },
          {
            serverId: "salesforce-devops-mcp-server",
            serverName: "Salesforce DevOps MCP Server",
            required: false,
            position: { x: 500, y: 100 },
            selectedTools: [
              "salesforce_test_execution",
              "salesforce_deployment_status",
              "salesforce_change_sets",
            ],
            alias: "Testing & Deployment",
          },
        ],
        connections: [
          {
            id: "bug-to-analysis",
            sourceServerId: "salesforce-mcp-server",
            targetServerId: "salesforce-developer-mcp-server",
            sourceTool: "salesforce_query_records",
            targetTool: "salesforce_read_apex",
            dataMapping: [
              {
                sourceField: "bug_description",
                targetField: "className",
              },
              { sourceField: "affected_class", targetField: "className" },
            ],
          },
          {
            id: "analysis-to-deploy",
            sourceServerId: "salesforce-developer-mcp-server",
            targetServerId: "salesforce-devops-mcp-server",
            sourceTool: "salesforce_write_apex",
            targetTool: "salesforce_test_execution",
            dataMapping: [
              { sourceField: "className", targetField: "testClasses" },
            ],
            condition: { type: "success" },
          },
        ],
        estimatedTime: "15-30 minutes",
        complexity: "intermediate",
        useCases: [
          "Critical bug fixes in Salesforce",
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
        name: "Salesforce Feature Development",
        description:
          "End-to-end feature development workflow from user story to deployment in Salesforce",
        category: "Development",
        icon: "🚀",
        color: "from-blue-500 to-purple-600",
        tags: ["development", "planning", "testing", "salesforce"],
        servers: [
          {
            serverId: "salesforce-business-mcp-server",
            serverName: "Salesforce Business MCP Server",
            required: true,
            position: { x: 50, y: 150 },
            selectedTools: [
              "salesforce_manage_opportunities",
              "salesforce_manage_cases",
              "salesforce_generate_reports",
            ],
            alias: "Business Requirements",
          },
          {
            serverId: "salesforce-developer-mcp-server",
            serverName: "Salesforce Developer MCP Server",
            required: true,
            position: { x: 250, y: 150 },
            selectedTools: [
              "salesforce_write_apex",
              "salesforce_write_apex_trigger",
              "salesforce_execute_anonymous",
            ],
            alias: "Development",
          },
          {
            serverId: "salesforce-admin-mcp-server",
            serverName: "Salesforce Admin MCP Server",
            required: false,
            position: { x: 450, y: 150 },
            selectedTools: [
              "salesforce_manage_field",
              "salesforce_manage_object",
              "salesforce_manage_permission_sets",
            ],
            alias: "Configuration",
          },
        ],
        connections: [
          {
            id: "requirements-to-dev",
            sourceServerId: "salesforce-business-mcp-server",
            targetServerId: "salesforce-developer-mcp-server",
            sourceTool: "salesforce_manage_opportunities",
            targetTool: "salesforce_write_apex",
            dataMapping: [
              { sourceField: "requirements", targetField: "classBody" },
              { sourceField: "feature_name", targetField: "className" },
            ],
          },
          {
            id: "dev-to-config",
            sourceServerId: "salesforce-developer-mcp-server",
            targetServerId: "salesforce-admin-mcp-server",
            sourceTool: "salesforce_write_apex",
            targetTool: "salesforce_manage_permission_sets",
            dataMapping: [
              { sourceField: "className", targetField: "permissionSetName" },
            ],
          },
        ],
        estimatedTime: "2-4 hours",
        complexity: "advanced",
        useCases: [
          "New Salesforce feature development",
          "Custom object and field creation",
          "Business process automation",
        ],
        popularity: 92,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "data-pipeline",
        name: "Data Processing & Analytics Pipeline",
        description:
          "Automated data extraction, analysis, and vector storage workflow using Salesforce and Milvus",
        category: "Data Science",
        icon: "📊",
        color: "from-green-500 to-teal-600",
        tags: ["data", "analytics", "automation", "ai"],
        servers: [
          {
            serverId: "salesforce-mcp-server",
            serverName: "Salesforce MCP Server",
            required: true,
            position: { x: 100, y: 200 },
            selectedTools: [
              "salesforce_query_records",
              "salesforce_aggregate_query",
              "salesforce_search_all",
            ],
            alias: "Data Extraction",
          },
          {
            serverId: "milvus-mcp-server",
            serverName: "Milvus Vector Database",
            required: true,
            position: { x: 300, y: 200 },
            selectedTools: [
              "create_collection",
              "insert_vectors",
              "search_similar",
            ],
            alias: "Vector Storage & Search",
          },
          {
            serverId: "salesforce-business-mcp-server",
            serverName: "Salesforce Business MCP Server",
            required: false,
            position: { x: 500, y: 200 },
            selectedTools: [
              "salesforce_generate_reports",
              "salesforce_create_dashboards",
              "salesforce_manage_email_templates",
            ],
            alias: "Reporting & Insights",
          },
        ],
        connections: [
          {
            id: "data-to-vector",
            sourceServerId: "salesforce-mcp-server",
            targetServerId: "milvus-mcp-server",
            sourceTool: "salesforce_query_records",
            targetTool: "insert_vectors",
            dataMapping: [{ sourceField: "records", targetField: "vectors" }],
          },
          {
            id: "vector-to-report",
            sourceServerId: "milvus-mcp-server",
            targetServerId: "salesforce-business-mcp-server",
            sourceTool: "search_similar",
            targetTool: "salesforce_generate_reports",
            dataMapping: [
              { sourceField: "search_results", targetField: "data_source" },
            ],
          },
        ],
        estimatedTime: "45-90 minutes",
        complexity: "intermediate",
        useCases: [
          "AI-powered data analysis",
          "Semantic search implementation",
          "Customer insights and recommendations",
        ],
        popularity: 78,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "devops-deployment",
        name: "Salesforce DevOps Deployment Pipeline",
        description:
          "Comprehensive CI/CD pipeline for Salesforce with testing, deployment, and monitoring",
        category: "DevOps",
        icon: "⚙️",
        color: "from-orange-500 to-red-600",
        tags: ["devops", "deployment", "monitoring", "automation"],
        servers: [
          {
            serverId: "salesforce-devops-mcp-server",
            serverName: "Salesforce DevOps MCP Server",
            required: true,
            position: { x: 150, y: 250 },
            selectedTools: [
              "salesforce_change_sets",
              "salesforce_test_execution",
              "salesforce_deployment_status",
            ],
            alias: "Deployment Engine",
          },
          {
            serverId: "salesforce-developer-mcp-server",
            serverName: "Salesforce Developer MCP Server",
            required: true,
            position: { x: 350, y: 250 },
            selectedTools: [
              "salesforce_read_apex",
              "salesforce_execute_anonymous",
              "salesforce_streaming_api",
            ],
            alias: "Code Validation",
          },
          {
            serverId: "salesforce-admin-mcp-server",
            serverName: "Salesforce Admin MCP Server",
            required: false,
            position: { x: 550, y: 250 },
            selectedTools: [
              "salesforce_monitor_org_limits",
              "salesforce_view_user_permissions",
              "salesforce_audit_trail",
            ],
            alias: "Monitoring & Compliance",
          },
        ],
        connections: [
          {
            id: "validate-to-deploy",
            sourceServerId: "salesforce-developer-mcp-server",
            targetServerId: "salesforce-devops-mcp-server",
            sourceTool: "salesforce_read_apex",
            targetTool: "salesforce_change_sets",
            dataMapping: [
              { sourceField: "className", targetField: "components" },
            ],
          },
          {
            id: "deploy-to-monitor",
            sourceServerId: "salesforce-devops-mcp-server",
            targetServerId: "salesforce-admin-mcp-server",
            sourceTool: "salesforce_deployment_status",
            targetTool: "salesforce_monitor_org_limits",
            dataMapping: [
              { sourceField: "deploymentId", targetField: "deployment_info" },
            ],
            condition: { type: "success" },
          },
        ],
        estimatedTime: "30-60 minutes",
        complexity: "advanced",
        useCases: [
          "Production deployments to Salesforce",
          "Infrastructure automation",
          "System health monitoring",
        ],
        popularity: 88,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "confluence-jira-integration",
        name: "Atlassian Collaboration Workflow",
        description:
          "Streamline project management with integrated Confluence documentation and Jira issue tracking",
        category: "Collaboration",
        icon: "🤝",
        color: "from-blue-500 to-indigo-600",
        tags: [
          "collaboration",
          "documentation",
          "project-management",
          "atlassian",
        ],
        servers: [
          {
            serverId: "atlassian-mcp-server",
            serverName: "Atlassian MCP Server",
            required: true,
            position: { x: 200, y: 300 },
            selectedTools: [
              "jira_create_issue",
              "jira_update_issue",
              "confluence_create_page",
              "confluence_update_page",
            ],
            alias: "Project Management",
          },
        ],
        connections: [],
        estimatedTime: "20-40 minutes",
        complexity: "beginner",
        useCases: [
          "Sprint planning and documentation",
          "Bug tracking with documentation",
          "Feature development lifecycle",
        ],
        popularity: 75,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "box-content-management",
        name: "Box AI-Powered Content Management",
        description:
          "Intelligent document processing and content management using Box with AI extraction",
        category: "Content Management",
        icon: "📦",
        color: "from-purple-500 to-pink-600",
        tags: ["content", "ai", "document-processing", "collaboration"],
        servers: [
          {
            serverId: "box-mcp-server",
            serverName: "Box MCP Server",
            required: true,
            position: { x: 200, y: 350 },
            selectedTools: [
              "box_ai_ask",
              "box_ai_extract",
              "box_text_representation",
              "box_folder_operations",
            ],
            alias: "Content Intelligence",
          },
        ],
        connections: [],
        estimatedTime: "30-45 minutes",
        complexity: "intermediate",
        useCases: [
          "Intelligent document search and analysis",
          "Automated data extraction from files",
          "Contract and invoice processing",
        ],
        popularity: 70,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "github-salesforce-sync",
        name: "GitHub to Salesforce Sync",
        description:
          "Synchronize GitHub repository updates with Salesforce development workflow",
        category: "Development",
        icon: "🔄",
        color: "from-gray-700 to-blue-600",
        tags: ["github", "salesforce", "version-control", "automation"],
        servers: [
          {
            serverId: "github-mcp-server",
            serverName: "GitHub MCP Server",
            required: true,
            position: { x: 100, y: 400 },
            selectedTools: [
              "create_or_update_file",
              "search_code",
              "get_file_contents",
            ],
            alias: "Version Control",
          },
          {
            serverId: "salesforce-developer-mcp-server",
            serverName: "Salesforce Developer MCP Server",
            required: true,
            position: { x: 350, y: 400 },
            selectedTools: [
              "salesforce_write_apex",
              "salesforce_write_apex_trigger",
              "salesforce_read_apex",
            ],
            alias: "Salesforce Development",
          },
        ],
        connections: [
          {
            id: "github-to-salesforce",
            sourceServerId: "github-mcp-server",
            targetServerId: "salesforce-developer-mcp-server",
            sourceTool: "get_file_contents",
            targetTool: "salesforce_write_apex",
            dataMapping: [
              { sourceField: "content", targetField: "classBody" },
              { sourceField: "path", targetField: "className" },
            ],
          },
        ],
        estimatedTime: "45-75 minutes",
        complexity: "advanced",
        useCases: [
          "Continuous integration with Salesforce",
          "Code synchronization between platforms",
          "Backup and version control for Apex code",
        ],
        popularity: 82,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: "system",
        isOfficial: true,
      },
      {
        id: "admin-user-onboarding",
        name: "Salesforce User Onboarding",
        description:
          "Automated user setup with profiles, permissions, and security configuration",
        category: "Administration",
        icon: "👥",
        color: "from-green-500 to-blue-500",
        tags: ["administration", "security", "user-management", "onboarding"],
        servers: [
          {
            serverId: "salesforce-admin-mcp-server",
            serverName: "Salesforce Admin MCP Server",
            required: true,
            position: { x: 200, y: 450 },
            selectedTools: [
              "salesforce_manage_users",
              "salesforce_manage_profiles",
              "salesforce_manage_permission_sets",
              "salesforce_view_user_permissions",
            ],
            alias: "User Administration",
          },
        ],
        connections: [],
        estimatedTime: "15-30 minutes",
        complexity: "beginner",
        useCases: [
          "New employee onboarding",
          "User access provisioning",
          "Security and compliance setup",
        ],
        popularity: 80,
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
    servers: CompositionServer[],
    userId: string,
    userName?: string,
    userEmail?: string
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
      userId,
      userName,
      userEmail,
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
