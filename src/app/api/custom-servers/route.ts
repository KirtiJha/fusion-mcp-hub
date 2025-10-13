import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { SelectedServer, SelectedTool } from "@/types/custom-server";
import { auth } from "@/auth";

interface CustomServerRequest {
  name: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  selectedServers: SelectedServer[];
  deploymentConfig: {
    type: "local" | "remote";
    port: number;
    bridgePort: number;
    healthEndpoint: string;
    toolsEndpoint: string;
  };
}

export async function GET() {
  try {
    // Get the current user session
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = await getDatabase();

    // Filter custom servers by userEmail
    const customServers = await db
      .collection("custom_servers")
      .find({ userEmail: session.user.email })
      .toArray();

    console.log(
      `Found ${customServers.length} custom servers for user ${session.user.email}`
    );

    return NextResponse.json({
      success: true,
      servers: customServers,
      count: customServers.length,
    });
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

    // Create custom server document
    const customServer = {
      id: new ObjectId().toString(),
      userId: session.user.id, // Add user ID for filtering
      userName: session.user.name || "Unknown User", // Store user name for reference
      userEmail: session.user.email || "", // Store user email for reference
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
        
        if (serverConfig && (serverConfig.type === 'stdio' || serverConfig.command)) {
          const config = {
            command: serverConfig.command === 'node' ? '/usr/local/bin/node' : serverConfig.command,
            args: serverConfig.args || [],
            env: serverConfig.env || {}
          };
          
          console.error(\`Setting config for \${serverId}:\`, config);
          this.serverConfigs.set(serverId, config);
          console.error(\`Loaded config for \${serverId}\`);
        } else {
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
      serverId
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
      for (const [key, value] of Object.entries(args)) {
        // Find the original parameter name that matches the sanitized key
        const originalParam = tool.parameters.find(param => {
          const sanitized = param.replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 64);
          return sanitized === key;
        });
        
        if (originalParam) {
          // Use original parameter name (without ? suffix)
          const cleanParam = originalParam.replace(/\\?$/, '');
          mappedArgs[cleanParam] = value;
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
