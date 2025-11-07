import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { SelectedServer, SelectedTool } from "@/types/custom-server";
import { auth } from "@/auth";
import { verifyApiToken } from "@/lib/auth/token-utils";
import { vectorSearchService } from "@/services/vectorSearchService";

export const dynamic = 'force-dynamic';

// Enable caching for GET requests
export const revalidate = 30; // Revalidate every 30 seconds (custom servers change more frequently)

interface CustomServerRequest {
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  selectedServers: SelectedServer[];
  workspaceId?: string; // Optional workspace ID
  deploymentConfig: {
    type: "local" | "remote";
    port: number;
    bridgePort: number;
    healthEndpoint: string;
    toolsEndpoint: string;
  };
}

export async function GET(request: NextRequest) {
  try {
    let userEmail: string | undefined;

    // Try API token authentication first (for CLI)
    const tokenVerification = await verifyApiToken(request);

    if (tokenVerification.valid) {
      userEmail = tokenVerification.userEmail;
    } else {
      // Fall back to session authentication (for web UI)
      const session = await auth();

      if (!session?.user?.email) {
        return NextResponse.json(
          { success: false, error: "Unauthorized" },
          { status: 401 }
        );
      }

      userEmail = session.user.email;
    }

    const db = await getDatabase();

    // Get workspace ID from query params if provided
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get("workspaceId");

    // Build filter - show all user's servers or filter by workspace
    const filter: Record<string, unknown> = { userEmail };
    if (workspaceId) {
      filter.workspaceId = workspaceId;
    }

    // Filter custom servers by userEmail and optionally by workspaceId
    // Only select needed fields to reduce payload size
    const customServers = await db
      .collection("custom_servers")
      .find(filter)
      .project({
        _id: 1,
        id: 1,
        name: 1,
        description: 1,
        category: 1,
        icon: 1,
        color: 1,
        createdAt: 1,
        selectedServers: 1,
        deploymentConfig: 1,
        workspaceId: 1,
        mcpConfig: 1, // Include MCP configuration for details view
        version: 1, // Include version for change history
        changeHistory: 1, // Include change history
      })
      .toArray();

    console.log(
      `Found ${customServers.length} custom servers for user ${userEmail}`
    );

    return NextResponse.json(
      {
        success: true,
        data: customServers,
        count: customServers.length,
      },
      {
        headers: {
          'Cache-Control': 'private, s-maxage=30, stale-while-revalidate=60',
        },
      }
    );
  } catch (error) {
    console.error("Error fetching custom servers:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch custom servers" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get the current user session
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          success: false,
          error: "Unauthorized. Please log in to create custom servers.",
        },
        { status: 401 }
      );
    }

    const body: CustomServerRequest = await request.json();
    const {
      name,
      description,
      category,
      icon,
      color,
      selectedServers,
      workspaceId, // Extract workspaceId from request
      deploymentConfig,
    } = body;

    console.log("Custom server request received:", {
      userId: session.user.id,
      userName: session.user.name,
      name,
      selectedServersCount: selectedServers?.length,
      totalTools: selectedServers?.reduce((sum, s) => sum + s.tools.length, 0),
    });

    // Log first tool structure for debugging
    if (selectedServers?.[0]?.tools?.[0]) {
      console.log("First tool structure:", {
        name: selectedServers[0].tools[0].name,
        parametersType: typeof selectedServers[0].tools[0].parameters,
        parametersIsArray: Array.isArray(
          selectedServers[0].tools[0].parameters
        ),
        parametersValue: selectedServers[0].tools[0].parameters,
      });
    }

    // Validate required fields (description can be empty string)
    if (!name || selectedServers === undefined || !deploymentConfig) {
      console.error("Validation failed:", {
        hasName: !!name,
        hasSelectedServers: selectedServers !== undefined,
        hasDeploymentConfig: !!deploymentConfig,
      });
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields",
          details: {
            hasName: !!name,
            hasSelectedServers: selectedServers !== undefined,
            hasDeploymentConfig: !!deploymentConfig,
          },
        },
        { status: 400 }
      );
    }

    // Validate selectedServers is an array
    if (!Array.isArray(selectedServers) || selectedServers.length === 0) {
      console.error("Invalid selectedServers:", {
        isArray: Array.isArray(selectedServers),
        length: Array.isArray(selectedServers) ? selectedServers.length : "N/A",
      });
      return NextResponse.json(
        {
          success: false,
          error: "selectedServers must be a non-empty array",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // Generate server files and configuration
    const serverCode = generateServerCode(body);
    const packageJson = generatePackageJson(body);
    const mcpConfig = generateMcpConfig(body);
    const httpSseTransport = generateHttpSseTransport();

    // Create custom server document
    const customServer = {
      id: new ObjectId().toString(),
      userId: session.user.id, // Add user ID for filtering
      userName: session.user.name || "Unknown User", // Store user name for reference
      userEmail: session.user.email || "", // Store user email for reference
      workspaceId: workspaceId || null, // Add workspace ID
      name,
      description,
      category,
      icon,
      color,
      selectedServers,
      deploymentConfig,
      serverCode,
      packageJson,
      mcpConfig,
      httpSseTransport,
      status: "Package Ready",
      deploymentStatus: "Not Deployed",
      createdAt: new Date(),
      updatedAt: new Date(),
      serverUrl: `http://localhost:${deploymentConfig.port}`,
      healthEndpoint: `http://localhost:${deploymentConfig.port}${deploymentConfig.healthEndpoint}`,
      toolsEndpoint: `http://localhost:${deploymentConfig.port}${deploymentConfig.toolsEndpoint}`,
    };

    // Insert into database
    await db.collection("custom_servers").insertOne(customServer);

    // Also add to main servers collection for discovery
    const mainServerEntry = {
      id: customServer.id,
      name: customServer.name,
      description: customServer.description,
      version: "1.0.0",
      language: "JavaScript",
      category: customServer.category,
      features: [
        "Custom Tool Composition",
        "HTTP Server",
        "Bridge Architecture",
      ],
      tools: selectedServers.flatMap((server: SelectedServer) => server.tools),
      setupInstructions: [
        {
          step: 1,
          title: "Download Server Files",
          description:
            "Download the generated server files from the custom server page",
          command: "",
        },
        {
          step: 2,
          title: "Install Dependencies",
          description: "Install the required dependencies",
          command: "npm install",
        },
        {
          step: 3,
          title: "Start Server",
          description: "Start the custom MCP server",
          command: "npm start",
        },
      ],
      useCases: [
        "Custom tool composition",
        "Selective functionality deployment",
        "Multi-server integration",
      ],
      icon: customServer.icon,
      color: customServer.color,
      defaultEndpoint: customServer.serverUrl,
      httpEndpoint: customServer.serverUrl,
      supportsHttp: true,
      supportsWebSocket: false,
      hostingType: deploymentConfig.type,
      isHosted: true,
      connectionModes: {
        http: {
          enabled: true,
          port: deploymentConfig.port,
          baseUrl: customServer.serverUrl,
          healthEndpoint: deploymentConfig.healthEndpoint,
          toolsEndpoint: deploymentConfig.toolsEndpoint,
          description: "HTTP server with custom tool selection",
        },
      },
      isCustomServer: true,
      customServerId: customServer.id,
    };

    await db.collection("mcp_servers").insertOne(mainServerEntry);

    // Sync with vector search index (async, don't block response)
    vectorSearchService.updateServerIndex({
      id: customServer.id,
      name: customServer.name,
      description: customServer.description,
      category: customServer.category,
      tools: selectedServers.flatMap((server: SelectedServer) => 
        server.tools.map(tool => ({
          name: tool.name,
          description: tool.description || tool.name,
          parameters: tool.parameters || [],
        }))
      ),
      features: ["Custom Tool Composition", "HTTP Server", "Bridge Architecture"],
      useCases: ["Custom tool composition", "Selective functionality deployment"],
      setupInstructions: [],
      tags: [customServer.category, "custom"],
      version: "1.0.0",
      language: "JavaScript",
      icon: customServer.icon,
      color: customServer.color,
      status: "approved",
      submittedBy: session.user.email || "",
      submittedAt: new Date(),
      downloadCount: 0,
      viewCount: 0,
      ratingAvg: 0,
      ratingCount: 0,
      lastUpdated: new Date(),
      author: {
        name: session.user.name || "Unknown",
        email: session.user.email,
      },
    }).catch(err => {
      console.error("[VectorSearch] Failed to sync custom server:", err);
    });

    return NextResponse.json({
      success: true,
      data: {
        serverId: customServer.id,
        serverUrl: customServer.serverUrl,
        healthEndpoint: customServer.healthEndpoint,
        toolsEndpoint: customServer.toolsEndpoint,
        downloadUrl: `/api/custom-servers/${customServer.id}/download`,
        mcpConfig: customServer.mcpConfig,
      },
    });
  } catch (error) {
    console.error("Error creating custom server:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create custom server" },
      { status: 500 }
    );
  }
}

function generateServerCode(config: CustomServerRequest): string {
  const { name, selectedServers, deploymentConfig } = config;

  return `#!/usr/bin/env node

// Generated Custom MCP Server: ${name}
// Supports both STDIO and HTTP transports
// Auto-generated by MCP Custom Server Builder

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import express from "express";
import cors from "cors";
import axios from "axios";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { HTTPSSETransport, createHTTPSSEClient } from "./http-sse-transport.js";

// Backend server connection management
class BackendServerManager {
  constructor() {
    this.connections = new Map();
    this.serverConfigs = new Map();
    this.mcpConfigPath = this.findMcpConfigPath();
    this.loadServerConfigs();
  }

  findMcpConfigPath() {
    // Common paths for mcp.json
    const possiblePaths = [
      path.join(process.env.HOME, 'Library/Application Support/Code/User/mcp.json'),
      path.join(process.env.HOME, '.config/Code/User/mcp.json'),
      path.join(process.cwd(), 'mcp.json'),
      '/Users/kirtijha/Library/Application Support/Code/User/mcp.json'
    ];

    for (const configPath of possiblePaths) {
      if (fs.existsSync(configPath)) {
        console.error(\`Found mcp.json at: \${configPath}\`);
        return configPath;
      }
    }

    throw new Error('Could not find mcp.json configuration file');
  }

  loadServerConfigs() {
    try {
      const mcpConfig = JSON.parse(fs.readFileSync(this.mcpConfigPath, 'utf8'));
      
      console.error(\`Loading server configs from \${this.mcpConfigPath}\`);
      console.error(\`Available servers in mcp.json:\`, Object.keys(mcpConfig.servers || {}));

      // Load all available server configurations from mcp.json
      // Server IDs should match the keys in mcp.json
      const servers = mcpConfig.clients?.claude?.mcpServers || mcpConfig.servers || {};
      
      for (const [serverId, serverConfig] of Object.entries(servers)) {
        console.error(\`Loading server '\${serverId}'\`);
        console.error(\`Found config:\`, serverConfig);
        
        // Handle STDIO servers (local process-based)
        if (serverConfig && (serverConfig.type === 'stdio' || serverConfig.command)) {
          const config = {
            type: 'stdio',
            command: serverConfig.command === 'node' ? '/usr/local/bin/node' : serverConfig.command,
            args: serverConfig.args || [],
            env: serverConfig.env || {}
          };
          
          console.error(\`Setting STDIO config for \${serverId}:\`, config);
          this.serverConfigs.set(serverId, config);
          console.error(\`Loaded STDIO config for \${serverId}\`);
        } 
        // Handle HTTP servers (remote HTTP+SSE)
        else if (serverConfig && serverConfig.type === 'http' && serverConfig.url) {
          const config = {
            type: 'http',
            url: serverConfig.url
          };
          
          console.error(\`Setting HTTP config for \${serverId}:\`, config);
          this.serverConfigs.set(serverId, config);
          console.error(\`Loaded HTTP config for \${serverId}\`);
        } 
        else {
          console.error(\`Warning: Could not find valid server config for \${serverId} in mcp.json\`);
          console.error(\`Available config:\`, serverConfig);
        }
      }

      console.error(\`Total loaded configs:\`, this.serverConfigs.size);
      console.error(\`Loaded server IDs:\`, Array.from(this.serverConfigs.keys()));

    } catch (error) {
      console.error('Error loading mcp.json:', error);
      throw new Error(\`Failed to load server configurations: \${error.message}\`);
    }
  }

  async getServerConnection(serverId) {
    if (this.connections.has(serverId)) {
      const connection = this.connections.get(serverId);
      // For now, assume connection is valid if it exists
      return connection;
    }

    return await this.createServerConnection(serverId);
  }

  async createServerConnection(serverId) {
    console.error(\`=== DEBUG createServerConnection ===\`);
    console.error(\`Requested serverId: \${serverId}\`);
    console.error(\`Available serverConfigs keys:\`, Array.from(this.serverConfigs.keys()));
    console.error(\`ServerConfigs map:\`, Array.from(this.serverConfigs.entries()));
    
    const config = this.serverConfigs.get(serverId);
    console.error(\`Creating connection for \${serverId}\`);
    console.error(\`Retrieved config:\`, config);
    
    if (!config) {
      console.error(\`Available configs:\`, Array.from(this.serverConfigs.keys()));
      throw new Error(\`No configuration found for server: \${serverId}\`);
    }

    // Handle HTTP servers (like Context7)
    if (config.type === 'http') {
      console.error(\`Creating HTTP+SSE connection to: \${config.url}\`);
      
      const httpClient = createHTTPSSEClient(config.url);
      
      const connection = {
        client: httpClient,
        transport: null, // HTTP clients don't have traditional transport
        serverId,
        type: 'http'
      };

      this.connections.set(serverId, connection);
      console.error(\`Connected to HTTP server: \${serverId}\`);
      
      return connection;
    }

    // Handle STDIO servers (local process-based)
    if (!config.command) {
      console.error(\`Config missing command field:\`, config);
      throw new Error(\`Server configuration for \${serverId} is missing command field\`);
    }

    console.error(\`Starting backend server: \${serverId} with command: \${config.command}\`);
    console.error(\`Args:\`, config.args);
    console.error(\`Env vars:\`, Object.keys(config.env || {}));
    
    // Create MCP client
    const client = new Client({
      name: \`proxy-client-\${serverId}\`,
      version: "1.0.0"
    }, {
      capabilities: {}
    });

    // Create transport with proper configuration
    const transportConfig = {
      command: config.command,
      args: config.args || [],
      env: { ...process.env, ...config.env }
    };
    
    console.error(\`Transport config before creating transport:\`, JSON.stringify(transportConfig, null, 2));
    console.error(\`Command type:\`, typeof transportConfig.command);
    console.error(\`Command value:\`, transportConfig.command);
    
    const transport = new StdioClientTransport(transportConfig);
    
    console.error(\`Transport created, serverParams:\`, transport._serverParams);

    await client.connect(transport);
    console.error(\`Connected to backend server: \${serverId}\`);

    const connection = {
      client,
      transport,
      serverId,
      type: 'stdio'
    };

    this.connections.set(serverId, connection);

    return connection;
  }

  async executeToolOnBackend(serverId, toolName, args) {
    try {
      const connection = await this.getServerConnection(serverId);
      
      // Call the tool on the backend server
      const result = await connection.client.callTool({
        name: toolName,
        arguments: args
      });

      return result;
    } catch (error) {
      console.error(\`Error executing tool \${toolName} on \${serverId}:\`, error);
      throw error;
    }
  }

  async shutdown() {
    for (const [serverId, connection] of this.connections) {
      try {
        await connection.transport.close();
      } catch (error) {
        console.error(\`Error shutting down \${serverId}:\`, error);
      }
    }
    this.connections.clear();
  }
}

// Initialize backend server manager
const backendManager = new BackendServerManager();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down backend connections...');
  await backendManager.shutdown();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.error('Shutting down backend connections...');
  await backendManager.shutdown();
  process.exit(0);
});

// Create the MCP server
const server = new Server(
  {
    name: "${name}",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Server configuration
const selectedServers = ${JSON.stringify(selectedServers, null, 2)};

// Tool definitions from selected servers
const tools = [
${selectedServers
  .flatMap((server: SelectedServer) =>
    server.tools.map((tool: SelectedTool) => {
      // Ensure parameters is an array
      const parameters = Array.isArray(tool.parameters) ? tool.parameters : [];

      return `  {
    "name": "${tool.name}",
    "description": "${tool.description}",
    "inputSchema": {
      "type": "object",
      "properties": {
${
  parameters.length > 0
    ? parameters
        .map((param: string) => {
          // Sanitize parameter name to match required pattern ^[a-zA-Z0-9_.-]{1,64}$
          const sanitizedParam = param
            .replace(/[^a-zA-Z0-9_.-]/g, "_")
            .slice(0, 64);
          const isOptional = param.includes("?");
          return `        "${sanitizedParam}": {
          "type": "string",
          "description": "${param} parameter${isOptional ? " (optional)" : ""}"
        }`;
        })
        .join(",\n")
    : `        "input": {
          "type": "string",
          "description": "Input parameter"
        }`
}
      },
      "required": ${JSON.stringify(
        parameters.length > 0
          ? parameters
              .filter((p) => !p.includes("?"))
              .map((p) => p.replace(/[^a-zA-Z0-9_.-]/g, "_").slice(0, 64))
              .slice(0, 1)
          : []
      )}
    }
  }`;
    })
  )
  .join(",\n")}
];

// Available tools mapping
const toolMapping = new Map();
${selectedServers
  .map((server: SelectedServer) =>
    server.tools
      .map(
        (tool: SelectedTool) =>
          `toolMapping.set('${tool.name}', { serverId: '${server.serverId}', endpoint: '${server.endpoint}' });`
      )
      .join("\n")
  )
  .join("\n")}

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: tools
  };
});

// Call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    const toolConfig = toolMapping.get(name);
    if (!toolConfig) {
      throw new Error(\`Unknown tool: \${name}\`);
    }

    console.error(\`Received tool call: \${name} with args:\`, JSON.stringify(args, null, 2));

    // Execute tool on actual backend server
    const response = await executeToolOnBackendServer(name, args);
    
    return {
      content: [
        {
          type: "text",
          text: response
        }
      ]
    };
  } catch (error) {
    console.error(\`Tool execution error for \${name}:\`, error);
    return {
      content: [
        {
          type: "text",
          text: \`Error executing tool \${name}: \${error.message}\`
        }
      ],
      isError: true
    };
  }
});

// Execute tool with real backend proxy
async function executeToolOnBackendServer(toolName, args) {
  try {
    // Find which server handles this tool
    const tool = selectedServers
      .flatMap(server => server.tools.map(tool => ({ ...tool, serverId: server.serverId })))
      .find(tool => tool.name === toolName);

    if (!tool) {
      throw new Error(\`Tool \${toolName} not found in configuration\`);
    }

    console.error(\`Executing tool \${toolName} on backend server \${tool.serverId}\`);

    // Map sanitized parameter names back to original parameter names
    const mappedArgs = {};
    if (args && typeof args === 'object') {
      // Extract parameter names from format "paramName (type, optional): description"
      const paramNames = tool.parameters.map(param => {
        const match = param.match(/^([a-zA-Z0-9_.-]+)/);
        return match ? match[1] : param;
      });

      for (const [key, value] of Object.entries(args)) {
        // Find original parameter matching sanitized key
        const originalParam = paramNames.find(paramName => {
          const sanitized = paramName.replace(/[^a-zA-Z0-9_.-]/g, '_');
          return key.startsWith(sanitized);
        });
        
        if (originalParam) {
          mappedArgs[originalParam] = value;
        } else {
          // Fallback to the provided key if no mapping found
          mappedArgs[key] = value;
        }
      }
    }

    console.error(\`Mapped args from \${JSON.stringify(args)} to \${JSON.stringify(mappedArgs)}\`);

    // Execute on the appropriate backend server
    const result = await backendManager.executeToolOnBackend(tool.serverId, toolName, mappedArgs);
    
    // Format the response
    if (result.content && Array.isArray(result.content)) {
      return result.content.map(item => item.text || JSON.stringify(item)).join('\\n');
    } else if (result.text) {
      return result.text;
    } else {
      return JSON.stringify(result, null, 2);
    }

  } catch (error) {
    console.error(\`Error executing tool \${toolName}:\`, error);
    throw new Error(\`Backend execution failed: \${error.message}\`);
  }
}

// Check command line arguments to determine mode
const args = process.argv.slice(2);
const mode = args[0] || 'stdio';

async function main() {
  if (mode === 'http') {
    // HTTP mode
    const app = express();
    app.use(cors());
    app.use(express.json());

    // Health check endpoint
    app.get('${deploymentConfig.healthEndpoint}', (req, res) => {
      const loadedConfigs = Array.from(backendManager.serverConfigs.keys());
      const connectionStatus = Array.from(backendManager.connections.entries()).map(([serverId, conn]) => ({
        serverId,
        connected: true // Simplified for now
      }));

      res.json({
        status: 'healthy',
        name: '${name}',
        version: '1.0.0',
        mode: 'http',
        totalTools: ${selectedServers.reduce(
          (total: number, server: SelectedServer) =>
            total + server.tools.length,
          0
        )},
        mcpConfigPath: backendManager.mcpConfigPath,
        loadedServerConfigs: loadedConfigs,
        activeConnections: connectionStatus,
        servers: selectedServers.map(s => ({
          id: s.serverId,
          name: s.serverName,
          toolCount: s.tools.length
        })),
        timestamp: new Date().toISOString()
      });
    });

    // Tools endpoint
    app.get('${deploymentConfig.toolsEndpoint}', (req, res) => {
      const allTools = selectedServers.flatMap(server => 
        server.tools.map(tool => ({
          ...tool,
          serverId: server.serverId,
          serverName: server.serverName
        }))
      );
      
      res.json({
        tools: allTools,
        totalCount: allTools.length,
        routing: allTools.reduce((acc, tool) => {
          acc[tool.name] = tool.serverId;
          return acc;
        }, {})
      });
    });

    // Debug endpoint for tool routing
    app.get('/debug/routing', (req, res) => {
      const toolRouting = {};
      selectedServers.forEach(server => {
        server.tools.forEach(tool => {
          toolRouting[tool.name] = {
            serverId: server.serverId,
            serverName: server.serverName,
            hasConfig: backendManager.serverConfigs.has(server.serverId),
            configDetails: backendManager.serverConfigs.get(server.serverId) || null
          };
        });
      });

      res.json({
        toolRouting,
        loadedConfigs: Object.fromEntries(backendManager.serverConfigs),
        mcpConfigPath: backendManager.mcpConfigPath
      });
    });

    // MCP over HTTP endpoint using SSE
    app.use('/mcp', async (req, res, next) => {
      try {
        const transport = new SSEServerTransport('/mcp', res);
        await server.connect(transport);
        console.error("${name} MCP Server connected via HTTP/SSE");
      } catch (error) {
        console.error("Error setting up SSE transport:", error);
        next(error);
      }
    });

    const PORT = process.env.PORT || ${deploymentConfig.port};
    app.listen(PORT, () => {
      console.error(\`${name} MCP Server running on http://localhost:\${PORT}\`);
      console.error(\`Health check: http://localhost:\${PORT}${
        deploymentConfig.healthEndpoint
      }\`);
      console.error(\`Tools list: http://localhost:\${PORT}${
        deploymentConfig.toolsEndpoint
      }\`);
      console.error(\`MCP endpoint: http://localhost:\${PORT}/mcp\`);
    });
  } else {
    // STDIO mode (default)
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("${name} MCP Server running on stdio");
  }
}

main().catch(console.error);`;
}

function generatePackageJson(config: CustomServerRequest): string {
  const { name, description } = config;

  return JSON.stringify(
    {
      name: name.toLowerCase().replace(/\s+/g, "-"),
      version: "1.0.0",
      description,
      main: "server.js",
      type: "module",
      scripts: {
        start: "node server.js",
        "start-http": "node server.js http",
        "start-stdio": "node server.js stdio",
        dev: "nodemon server.js",
        test: 'echo "Error: no test specified" && exit 1',
      },
      dependencies: {
        "@modelcontextprotocol/sdk": "^0.4.0",
        express: "^4.18.2",
        axios: "^1.6.0",
        cors: "^2.8.5",
        eventsource: "^2.0.2",
      },
      devDependencies: {
        nodemon: "^3.0.1",
      },
      keywords: ["mcp", "server", "custom", "bridge"],
      author: "Fusion MCP Hub Custom Server Builder",
      license: "MIT",
    },
    null,
    2
  );
}

function generateHttpSseTransport(): string {
  return `#!/usr/bin/env node

/**
 * Custom HTTP+SSE Transport for Context7-style MCP servers
 * 
 * Context7 uses a hybrid approach:
 * - Client sends JSON-RPC via HTTP POST
 * - Server responds with SSE format (event: message\\ndata: {...})
 * - Requires both 'application/json, text/event-stream' in Accept header
 */

import axios from 'axios';

export class HTTPSSETransport {
  constructor(url) {
    this.url = url;
    this._connected = false;
  }

  async start() {
    // For HTTP+SSE transport, we don't need a persistent connection
    // Just mark as connected
    this._connected = true;
    
    // Do initialization handshake
    try {
      const initResponse = await this.send({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2024-11-05',
          capabilities: {},
          clientInfo: {
            name: 'custom-mcp-server',
            version: '1.0.0'
          }
        }
      });
      
      console.error('HTTP+SSE Transport initialized:', initResponse);
    } catch (error) {
      console.error('Failed to initialize HTTP+SSE transport:', error.message);
      throw error;
    }
  }

  async close() {
    this._connected = false;
    if (this.onclose) {
      this.onclose();
    }
  }

  async send(message) {
    if (!this._connected) {
      throw new Error('Not connected');
    }

    try {
      const response = await axios.post(this.url, message, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json, text/event-stream'
        },
        timeout: 60000,
        // Don't transform response - we need to parse SSE format
        transformResponse: [(data) => data]
      });

      // Parse SSE format response
      // Format: "event: message\\ndata: {...}\\n\\n"
      const sseData = response.data;
      
      // Extract JSON from SSE format
      const dataMatch = sseData.match(/data: ({.*})/);
      if (!dataMatch) {
        throw new Error(\`Invalid SSE response format: \${sseData}\`);
      }

      const jsonData = JSON.parse(dataMatch[1]);
      
      // If there's an onmessage callback, call it
      if (this.onmessage) {
        this.onmessage(jsonData);
      }

      return jsonData;
    } catch (error) {
      if (this.onerror) {
        this.onerror(error);
      }
      throw error;
    }
  }
}

// Make it compatible with MCP Client expectations
export function createHTTPSSEClient(url) {
  return {
    async callTool(request) {
      console.error('HTTP+SSE callTool request:', JSON.stringify(request, null, 2));
      
      const transport = new HTTPSSETransport(url);
      await transport.start();
      
      // Format the request properly for Context7
      const mcpRequest = {
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'tools/call',
        params: {
          name: request.name,
          arguments: request.arguments || {}
        }
      };
      
      console.error('Sending MCP request:', JSON.stringify(mcpRequest, null, 2));
      
      const response = await transport.send(mcpRequest);
      
      console.error('Received response:', JSON.stringify(response, null, 2));
      
      return response.result || response;
    },
    
    async request(request) {
      const transport = new HTTPSSETransport(url);
      await transport.start();
      
      const response = await transport.send({
        jsonrpc: '2.0',
        id: Date.now(),
        ...request
      });
      
      return response.result || response;
    }
  };
}
`;
}

function generateMcpConfig(
  config: CustomServerRequest
): Record<string, unknown> {
  const { name } = config;
  const serverKey = name.toLowerCase().replace(/\s+/g, "-");

  // Return just the server-specific config without the "servers" wrapper
  // This makes it tool-agnostic and easy to add to any MCP config file
  return {
    [serverKey]: {
      command: "node",
      args: ["server.js", "stdio"],
      type: "stdio",
    },
  };
}
