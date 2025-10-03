/**
 * MCP Server Registry
 * Central registry of available MCP servers with their configuration
 */

export interface MCPServerDefinition {
  id: string;
  name: string;
  description: string;
  command: string;
  args: string[];
  env?: Record<string, string>;
  type?: "stdio" | "sse";
  category: string;
  requiresAuth: boolean;
  setupUrl?: string;
}

export const mcpServers: MCPServerDefinition[] = [
  {
    id: "salesforce-mcp-server",
    name: "salesforce-mcp-server",
    description: "Official Salesforce MCP Server for Apex, Triggers, Objects",
    command: "node",
    args: ["<path-to-salesforce-mcp-server>/dist/index.js"],
    env: {
      SALESFORCE_CONNECTION_TYPE: "User_Password",
      SALESFORCE_USERNAME: "<your-username>",
      SALESFORCE_PASSWORD: "<your-password>",
      SALESFORCE_TOKEN: "<your-token>",
      SALESFORCE_INSTANCE_URL: "<your-instance-url>",
    },
    type: "stdio",
    category: "Salesforce",
    requiresAuth: true,
    setupUrl: "https://github.com/salesforce/salesforce-mcp-server",
  },
  {
    id: "salesforce-context7-mcp",
    name: "salesforce-context7-mcp",
    description:
      "Salesforce Context7 MCP Server for documentation and code examples",
    command: "node",
    args: ["<path-to-salesforce-context7-mcp>/server.js", "stdio"],
    type: "stdio",
    category: "Salesforce",
    requiresAuth: false,
    setupUrl: "https://github.com/salesforce/salesforce-context7-mcp",
  },
  {
    id: "github-mcp-server",
    name: "github-mcp-server",
    description: "GitHub MCP Server for repository operations",
    command: "docker",
    args: [
      "run",
      "-i",
      "--rm",
      "-e",
      "GITHUB_PERSONAL_ACCESS_TOKEN",
      "-e",
      "GITHUB_HOST",
      "ghcr.io/github/github-mcp-server",
    ],
    env: {
      GITHUB_PERSONAL_ACCESS_TOKEN: "<your-github-token>",
      GITHUB_HOST: "https://github.com",
    },
    category: "Development",
    requiresAuth: true,
    setupUrl: "https://github.com/github/github-mcp-server",
  },
  {
    id: "atlassian-mcp-server",
    name: "atlassian-mcp-server",
    description: "Atlassian MCP Server for Jira operations",
    command: "uvx",
    args: [
      "mcp-atlassian",
      "--jira-url=<your-jira-url>",
      "--jira-username=<your-username>",
      "--jira-token=<your-token>",
    ],
    type: "stdio",
    category: "Project Management",
    requiresAuth: true,
    setupUrl:
      "https://github.com/modelcontextprotocol/servers/tree/main/src/atlassian",
  },
  {
    id: "milvus-mcp-server",
    name: "milvus-mcp-server",
    description: "Milvus Vector Database MCP Server",
    command: "uv",
    args: [
      "--directory",
      "<path-to-mcp-server-milvus>",
      "run",
      "run_server.py",
      "--milvus-uri",
      "<your-milvus-uri>",
    ],
    type: "stdio",
    category: "Database",
    requiresAuth: true,
  },
  {
    id: "mcp-server-box",
    name: "mcp-server-box",
    description: "Box Cloud Storage MCP Server",
    command: "uv",
    args: [
      "--directory",
      "<path-to-mcp-server-box>",
      "run",
      "src/mcp_server_box.py",
      "--auth",
      "ccg",
    ],
    category: "Storage",
    requiresAuth: true,
  },
  {
    id: "carbon-salesforce-mcp",
    name: "carbon-salesforce-mcp",
    description:
      "Carbon Salesforce MCP Server for IBM Carbon Design integration",
    command: "node",
    args: ["<path-to-carbon-salesforce-mcp>/dist/index.js"],
    env: {
      IBM_GITHUB_TOKEN: "<your-github-token>",
    },
    category: "Salesforce",
    requiresAuth: true,
  },
];

/**
 * Find MCP server by ID
 */
export function findMCPServer(
  serverId: string
): MCPServerDefinition | undefined {
  return mcpServers.find((server) => server.id === serverId);
}

/**
 * Get servers by category
 */
export function getMCPServersByCategory(
  category: string
): MCPServerDefinition[] {
  return mcpServers.filter((server) => server.category === category);
}

/**
 * Get all categories
 */
export function getMCPCategories(): string[] {
  const categories = new Set(mcpServers.map((server) => server.category));
  return Array.from(categories).sort();
}
