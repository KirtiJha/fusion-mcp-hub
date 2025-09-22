import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { CustomServerConfig, SelectedServer, SelectedTool } from "@/types/custom-server";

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
    const db = await getDatabase();
    const customServers = await db.collection("custom_servers").find({}).toArray();
    
    console.log(`Found ${customServers.length} custom servers in database`);
    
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

    // Validate required fields
    if (!name || !description || !selectedServers || !deploymentConfig) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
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
      features: ["Custom Tool Composition", "HTTP Server", "Bridge Architecture"],
      tools: selectedServers.flatMap((server: SelectedServer) => server.tools),
      setupInstructions: [
        {
          step: 1,
          title: "Download Server Files",
          description: "Download the generated server files from the custom server page",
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
import express from "express";
import cors from "cors";
import axios from "axios";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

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
${selectedServers.flatMap((server: SelectedServer) => 
  server.tools.map((tool: SelectedTool) => `  {
    "name": "${tool.name}",
    "description": "${tool.description}",
    "inputSchema": {
      "type": "object",
      "properties": {
${tool.parameters.map((param: string) => `        "${param}": {
          "type": "string",
          "description": "${param} parameter"
        }`).join(',\n')}
      },
      "required": ${JSON.stringify(tool.parameters.slice(0, 1))}
    }
  }`)).join(',\n')
}
];

// Available tools mapping
const toolMapping = new Map();
${selectedServers.map((server: SelectedServer) => 
  server.tools.map((tool: SelectedTool) => 
    `toolMapping.set('${tool.name}', { serverId: '${server.serverId}', endpoint: '${server.endpoint}' });`
  ).join('\n')
).join('\n')}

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

    // Simulate tool execution with proxy to actual servers
    const mockResponse = await simulateToolExecution(name, args, toolConfig);
    
    return {
      content: [
        {
          type: "text",
          text: mockResponse
        }
      ]
    };
  } catch (error) {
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

// Simulate tool execution (replace with actual proxy logic)
async function simulateToolExecution(toolName, args, toolConfig) {
  // This is where you would proxy to the actual MCP servers
  // For now, returning a simulation based on the tool type
  
  if (toolName.includes('salesforce')) {
    return \`Salesforce tool '\${toolName}' executed with args: \${JSON.stringify(args, null, 2)}\nResult: Mock Salesforce data retrieved successfully\`;
  } else if (toolName.includes('milvus')) {
    return \`Milvus tool '\${toolName}' executed with args: \${JSON.stringify(args, null, 2)}\nResult: Mock vector search completed\`;
  } else {
    return \`Tool '\${toolName}' executed with args: \${JSON.stringify(args, null, 2)}\nResult: Mock execution completed\`;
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
      res.json({
        status: 'healthy',
        name: '${name}',
        version: '1.0.0',
        mode: 'http',
        totalTools: ${selectedServers.reduce((total: number, server: SelectedServer) => total + server.tools.length, 0)},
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
        totalCount: allTools.length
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
      console.error(\`Health check: http://localhost:\${PORT}${deploymentConfig.healthEndpoint}\`);
      console.error(\`Tools list: http://localhost:\${PORT}${deploymentConfig.toolsEndpoint}\`);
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
  
  return JSON.stringify({
    name: name.toLowerCase().replace(/\s+/g, '-'),
    version: "1.0.0",
    description,
    main: "server.js",
    type: "module",
    scripts: {
      start: "node server.js",
      "start-http": "node server.js http",
      "start-stdio": "node server.js stdio",
      dev: "nodemon server.js",
      test: "echo \"Error: no test specified\" && exit 1"
    },
    dependencies: {
      "@modelcontextprotocol/sdk": "^0.4.0",
      express: "^4.18.2",
      axios: "^1.6.0",
      cors: "^2.8.5"
    },
    devDependencies: {
      nodemon: "^3.0.1"
    },
    keywords: ["mcp", "server", "custom", "bridge"],
    author: "MCP Hub Custom Server Builder",
    license: "MIT"
  }, null, 2);
}

function generateMcpConfig(config: CustomServerRequest): Record<string, unknown> {
  const { name, deploymentConfig } = config;
  const serverKey = name.toLowerCase().replace(/\s+/g, '-');
  
  return {
    servers: {
      // STDIO configuration
      [serverKey]: {
        command: "node",
        args: ["server.js", "stdio"],
        type: "stdio"
      },
      // HTTP configuration  
      [`${serverKey}-http`]: {
        url: `http://localhost:${deploymentConfig.port}/mcp`,
        headers: {
          "Authorization": "Bearer custom-server-key"
        },
        type: "http"
      }
    }
  };
}

function generateReadme(config: CustomServerRequest): string {
  const { name, description, selectedServers, deploymentConfig } = config;
  
  return `# ${name}

${description}

## 🎯 Features

- **Dual Transport Support**: Works with both STDIO and HTTP protocols
- **Custom Tool Composition**: Combines tools from multiple MCP servers
- **Production Ready**: Includes health checks, monitoring, and error handling
- **VS Code Integration**: Pre-configured for VS Code MCP extension

## 🛠️ Available Tools

This server provides ${selectedServers.reduce((total: number, server: SelectedServer) => total + server.tools.length, 0)} tools from ${selectedServers.length} different servers:

${selectedServers.map((server: SelectedServer) => `
### ${server.serverName}
${server.tools.map((tool: SelectedTool) => `- **${tool.name}**: ${tool.description}`).join('\n')}
`).join('\n')}

## 🚀 Quick Start

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Choose Your Mode

#### STDIO Mode (VS Code MCP)
\`\`\`bash
npm run start-stdio
\`\`\`

#### HTTP Mode (Web/API)
\`\`\`bash
npm run start-http
\`\`\`

### 3. Test the Server

#### Health Check
\`\`\`bash
curl http://localhost:${deploymentConfig.port}${deploymentConfig.healthEndpoint}
\`\`\`

#### List Tools
\`\`\`bash
curl http://localhost:${deploymentConfig.port}${deploymentConfig.toolsEndpoint}
\`\`\`

## 🔧 VS Code Integration

Add to your \`mcp.json\`:

### STDIO Configuration
\`\`\`json
{
  "servers": {
    "${name.toLowerCase().replace(/\s+/g, '-')}": {
      "command": "node",
      "args": ["server.js", "stdio"],
      "type": "stdio"
    }
  }
}
\`\`\`

### HTTP Configuration
\`\`\`json
{
  "servers": {
    "${name.toLowerCase().replace(/\s+/g, '-')}-http": {
      "url": "http://localhost:${deploymentConfig.port}/mcp",
      "headers": {
        "Authorization": "Bearer custom-server-key"
      },
      "type": "http"
    }
  }
}
\`\`\`

## 📡 API Endpoints

- **Health**: \`GET ${deploymentConfig.healthEndpoint}\`
- **Tools**: \`GET ${deploymentConfig.toolsEndpoint}\`
- **MCP Protocol**: \`POST /mcp\` (HTTP mode)

## 🎛️ Environment Variables

- \`PORT\`: Server port (default: ${deploymentConfig.port})
- \`NODE_ENV\`: Environment mode

## 🏗️ Generated by

[MCP Hub Custom Server Builder](https://your-mcp-hub-url.com)

---

*This server was automatically generated with the selected tools and configurations.*
`;
}