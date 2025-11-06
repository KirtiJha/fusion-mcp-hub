import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { workflowAnalysisService } from "@/services/workflowAnalysisService";
import { serverService } from "@/services/server-service";
import type { SelectedServer, SelectedTool } from "@/types/custom-server";
import { auth } from "@/auth";

// Import server generation functions from custom-servers route
// These are the same functions used in /api/custom-servers
function generateServerCode(config: {
  name: string;
  description: string;
  selectedServers: SelectedServer[];
  deploymentConfig: {
    type: "local" | "remote";
    port: number;
    bridgePort: number;
  };
}) {
  const { name, deploymentConfig } = config;
  const serverNameKebab = name.toLowerCase().replace(/\s+/g, "-");

  return `#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import fetch from "node-fetch";

const BRIDGE_URL = "http://localhost:${deploymentConfig.bridgePort}";

class ${name.replace(/\s+/g, "")}Server {
  constructor() {
    this.server = new Server(
      {
        name: "${serverNameKebab}",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
    this.server.onerror = (error) => console.error("[MCP Error]", error);
    process.on("SIGINT", async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      try {
        const response = await fetch(\`\${BRIDGE_URL}/tools\`);
        const data = await response.json();
        return { tools: data.tools || [] };
      } catch (error) {
        console.error("Error fetching tools:", error);
        return { tools: [] };
      }
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        const response = await fetch(\`\${BRIDGE_URL}/call-tool\`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request.params),
        });
        const result = await response.json();
        return result;
      } catch (error) {
        console.error("Error calling tool:", error);
        throw error;
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("${name} MCP server running on stdio");
  }
}

const server = new ${name.replace(/\s+/g, "")}Server();
server.run().catch(console.error);
`;
}

function generatePackageJson(config: {
  name: string;
  description: string;
  deploymentConfig: {
    port: number;
  };
}) {
  const { name, description, deploymentConfig } = config;
  const serverNameKebab = name.toLowerCase().replace(/\s+/g, "-");

  return {
    name: serverNameKebab,
    version: "1.0.0",
    description: description,
    type: "module",
    bin: {
      [serverNameKebab]: "./index.js",
    },
    scripts: {
      start: "node index.js",
      bridge: `node bridge.js ${deploymentConfig.port}`,
    },
    dependencies: {
      "@modelcontextprotocol/sdk": "^0.5.0",
      "node-fetch": "^3.3.0",
    },
  };
}

function generateMcpConfig(config: {
  name: string;
  deploymentConfig: {
    port: number;
  };
}) {
  const { name, deploymentConfig } = config;
  const serverNameKebab = name.toLowerCase().replace(/\s+/g, "-");

  // Return just the server-specific config without the "mcpServers" wrapper
  // This makes it tool-agnostic and easy to add to any MCP config file
  return {
    [serverNameKebab]: {
      command: "node",
      args: ["/path/to/your/server/index.js"],
      env: {
        BRIDGE_PORT: deploymentConfig.port.toString(),
      },
      type: "stdio",
    },
  };
}

export async function POST(request: NextRequest) {
  try {
    // Get user session for authentication and LLM configuration
    const session = await auth();
    
    if (!session?.user?.email) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized. Please log in to create workflow servers.",
        },
        { status: 401 }
      );
    }

    const userEmail = session.user.email;
    const userId = session.user.id || session.user.email;

    const body = await request.json();
    const {
      description,
      selectedRecommendations,
      workflowName,
      workflowDescription,
      customization,
    } = body;

    console.log("Workflow generation request:", {
      userId,
      userEmail,
      description,
      selectedRecommendations: selectedRecommendations?.length || 0,
      workflowName,
      workflowDescription,
    });

    if (!description || typeof description !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "Workflow description is required",
        },
        { status: 400 }
      );
    }

    // Fetch all servers from MongoDB
    const { servers: allServers } = await serverService.getAllServers({
      limit: 100,
    });

    // Re-analyze to get fresh recommendations using AI
    const intent = await workflowAnalysisService.analyzeIntentWithAI(
      description,
      userId
    );
    let recommendations = await workflowAnalysisService.recommendTools(
      intent,
      allServers,
      userId
    );

    // Filter to only selected recommendations if provided
    if (selectedRecommendations && Array.isArray(selectedRecommendations)) {
      recommendations = recommendations.filter((rec) =>
        selectedRecommendations.includes(rec.serverId)
      );
    }

    console.log("Filtered recommendations:", recommendations.length, "servers");
    console.log(
      "Recommendation server IDs:",
      recommendations.map((r) => r.serverId)
    );

    // Generate workflow
    const workflow = workflowAnalysisService.generateWorkflow(
      intent,
      recommendations
    );

    console.log("Generated workflow:", {
      name: workflow.name,
      steps: workflow.steps.length,
      requiredServers: workflow.requiredServers,
    });

    // Validate workflow
    const validation = workflowAnalysisService.validateWorkflow(workflow);
    if (!validation.isValid) {
      console.error("Workflow validation failed:", validation.errors);
      return NextResponse.json(
        {
          success: false,
          error: "Generated workflow is invalid",
          details: validation.errors,
          warnings: validation.warnings,
        },
        { status: 400 }
      );
    }

    // Convert workflow recommendations to custom server format
    const selectedServers: SelectedServer[] = recommendations.map((rec) => {
      const server = allServers.find((s) => s.id === rec.serverId);
      if (!server) {
        throw new Error(`Server ${rec.serverId} not found`);
      }

      const selectedTools: SelectedTool[] = rec.tools.map((tool) => {
        // Find the actual tool from the server to get proper parameters
        const actualTool = server.tools.find((t) => t.name === tool.name);

        return {
          name: tool.name,
          description: tool.description,
          parameters: actualTool?.parameters || [],
          category: server.category,
          serverId: rec.serverId,
          serverName: rec.serverName,
        };
      });

      return {
        serverId: rec.serverId,
        serverName: rec.serverName,
        tools: selectedTools,
        endpoint: server.defaultEndpoint || "",
        isLocal: server.hostingType !== "remote",
      };
    });

    // Generate custom server configuration
    const serverName =
      workflowName ||
      customization?.name ||
      workflow.name.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

    const serverDescription =
      workflowDescription ||
      customization?.description ||
      `Workflow server for: ${description.slice(0, 100)}${
        description.length > 100 ? "..." : ""
      }`;

    const customServerConfig = {
      name: serverName,
      description: serverDescription,
      category: customization?.category || "Workflow Automation",
      icon: customization?.icon || "⚡",
      color: customization?.color || "from-purple-500 to-blue-600",
      selectedServers,
      deploymentConfig: {
        type: "local" as const,
        port: customization?.port || 4000,
        bridgePort: customization?.bridgePort || 4001,
        healthEndpoint: "/health",
        toolsEndpoint: "/tools",
      },
      workflowMetadata: {
        intent: intent.rawDescription,
        complexity: workflow.complexity,
        estimatedExecutionTime: workflow.estimatedExecutionTime,
        steps: workflow.steps,
        generatedAt: new Date().toISOString(),
      },
    };

    // Generate server files directly instead of making HTTP call
    const serverCode = generateServerCode(customServerConfig);
    const packageJson = generatePackageJson(customServerConfig);
    const mcpConfig = generateMcpConfig(customServerConfig);

    // Create server ID
    const serverId = new ObjectId().toString();

    // Create custom server document
    const db = await getDatabase();
    const customServer = {
      id: serverId,
      userEmail, // ✅ Add user email for ownership tracking
      userId, // ✅ Add user ID for reference
      name: serverName,
      description: serverDescription,
      category: customServerConfig.category,
      icon: customServerConfig.icon,
      color: customServerConfig.color,
      selectedServers,
      deploymentConfig: customServerConfig.deploymentConfig,
      serverCode,
      packageJson,
      mcpConfig,
      status: "Package Ready",
      deploymentStatus: "Not Deployed",
      createdAt: new Date(),
      updatedAt: new Date(),
      serverUrl: `http://localhost:${customServerConfig.deploymentConfig.port}`,
      healthEndpoint: `http://localhost:${customServerConfig.deploymentConfig.port}${customServerConfig.deploymentConfig.healthEndpoint}`,
      toolsEndpoint: `http://localhost:${customServerConfig.deploymentConfig.port}${customServerConfig.deploymentConfig.toolsEndpoint}`,
    };

    // Insert into database
    await db.collection("custom_servers").insertOne(customServer);

    // Store workflow metadata separately
    await db.collection("workflow_servers").insertOne({
      serverId,
      userEmail, // ✅ Add user email for tracking
      userId, // ✅ Add user ID for reference
      workflowName: serverName,
      intent: intent.rawDescription,
      workflow,
      recommendations,
      validation,
      customization,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      data: {
        id: serverId,
        _id: serverId,
        name: serverName,
        serverName,
        workflow,
        downloadUrl: `/api/custom-servers/${serverId}/download`,
        serverUrl: customServer.serverUrl,
        healthEndpoint: customServer.healthEndpoint,
        toolsEndpoint: customServer.toolsEndpoint,
        mcpConfig: mcpConfig,
        metadata: {
          totalTools: selectedServers.reduce(
            (sum, s) => sum + s.tools.length,
            0
          ),
          totalServers: selectedServers.length,
          complexity: workflow.complexity,
          estimatedTime: workflow.estimatedExecutionTime,
        },
      },
    });
  } catch (error) {
    console.error("Error generating workflow server:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to generate workflow server",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
