/**
 * Client-Side MCP Configuration Checker
 * Validates servers against user's uploaded mcp.json configuration
 * No helper needed - runs entirely in the browser
 */

export interface ServerConfigStatus {
  serverId: string;
  serverName: string;
  isConfigured: boolean;
  isAvailable: boolean;
  status?: "connected" | "not-configured" | "error" | "checking";
  error?: string;
  configSnippet?: string;
  setupInstructions?: string;
  documentationUrl?: string;
}

export interface MCPServerConfig {
  id: string;
  name: string;
  command?: string;
  args?: string[];
  env?: Record<string, string>;
}

export interface MCPJsonConfig {
  servers?: Record<
    string,
    {
      command: string;
      args?: string[];
      env?: Record<string, string>;
      type?: string;
    }
  >;
}

const MCP_CONFIG_STORAGE_KEY = "mcp_json_config";
const MCP_CONFIG_TIMESTAMP_KEY = "mcp_json_timestamp";

/**
 * Save mcp.json configuration to sessionStorage
 */
export function saveMCPConfig(config: MCPJsonConfig): void {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.setItem(MCP_CONFIG_STORAGE_KEY, JSON.stringify(config));
    sessionStorage.setItem(MCP_CONFIG_TIMESTAMP_KEY, Date.now().toString());
  } catch (error) {
    console.error("Failed to save MCP config:", error);
  }
}

/**
 * Load mcp.json configuration from sessionStorage
 */
export function loadMCPConfig(): MCPJsonConfig | null {
  if (typeof window === "undefined") return null;

  try {
    const configStr = sessionStorage.getItem(MCP_CONFIG_STORAGE_KEY);
    if (!configStr) return null;
    return JSON.parse(configStr) as MCPJsonConfig;
  } catch (error) {
    console.error("Failed to load MCP config:", error);
    return null;
  }
}

/**
 * Clear cached mcp.json configuration
 */
export function clearMCPConfig(): void {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.removeItem(MCP_CONFIG_STORAGE_KEY);
    sessionStorage.removeItem(MCP_CONFIG_TIMESTAMP_KEY);
  } catch (error) {
    console.error("Failed to clear MCP config:", error);
  }
}

/**
 * Get when the config was last updated
 */
export function getMCPConfigTimestamp(): number | null {
  if (typeof window === "undefined") return null;

  try {
    const timestamp = sessionStorage.getItem(MCP_CONFIG_TIMESTAMP_KEY);
    return timestamp ? parseInt(timestamp, 10) : null;
  } catch {
    return null;
  }
}

/**
 * Check if MCP servers are configured based on user's uploaded mcp.json
 */
export async function checkMCPServerConfiguration(
  servers: MCPServerConfig[]
): Promise<{
  serverStatuses: ServerConfigStatus[];
  allConfigured: boolean;
  configLoaded: boolean;
}> {
  // Load cached config from sessionStorage
  const mcpConfig = loadMCPConfig();

  if (!mcpConfig || !mcpConfig.servers) {
    // No config loaded - return all servers as not configured
    return {
      serverStatuses: servers.map((server) => ({
        serverId: server.id,
        serverName: server.name,
        isConfigured: false,
        isAvailable: false,
        status: "not-configured" as const,
        error: "mcp.json not loaded. Please upload your mcp.json file.",
        configSnippet: generateConfigSnippet(server),
        setupInstructions: generateSetupInstructions(server),
      })),
      allConfigured: false,
      configLoaded: false,
    };
  }

  // Check each server against the loaded config
  const serverStatuses: ServerConfigStatus[] = servers.map((server) => {
    const configuredServer = mcpConfig.servers?.[server.id];

    if (configuredServer) {
      // Server is configured
      return {
        serverId: server.id,
        serverName: server.name,
        isConfigured: true,
        isAvailable: true,
        status: "connected" as const,
      };
    } else {
      // Server not found in config
      return {
        serverId: server.id,
        serverName: server.name,
        isConfigured: false,
        isAvailable: false,
        status: "not-configured" as const,
        configSnippet: generateConfigSnippet(server),
        setupInstructions: generateSetupInstructions(server),
      };
    }
  });

  const allConfigured = serverStatuses.every((s) => s.isConfigured);

  return {
    serverStatuses,
    allConfigured,
    configLoaded: true,
  };
}

/**
 * Parse and validate mcp.json file content
 */
export function parseMCPJsonFile(content: string): {
  success: boolean;
  config?: MCPJsonConfig;
  error?: string;
} {
  try {
    const parsed = JSON.parse(content);

    // Validate structure
    if (!parsed || typeof parsed !== "object") {
      return { success: false, error: "Invalid JSON structure" };
    }

    if (!parsed.servers || typeof parsed.servers !== "object") {
      return { success: false, error: 'Missing "servers" object in mcp.json' };
    }

    return { success: true, config: parsed as MCPJsonConfig };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to parse JSON",
    };
  }
}

/**
 * Generate mcp.json configuration snippet for a server
 */
function generateConfigSnippet(server: MCPServerConfig): string {
  const config: Record<string, string | string[] | Record<string, string>> = {
    command: server.command || "node",
    args: server.args || [],
  };

  if (server.env && Object.keys(server.env).length > 0) {
    config.env = server.env;
  }

  return JSON.stringify(
    {
      servers: {
        [server.id]: config,
      },
    },
    null,
    2
  );
}

/**
 * Generate setup instructions based on server type
 */
function generateSetupInstructions(server: MCPServerConfig): string {
  const serverName = server.name.toLowerCase();

  // Detect server type and provide specific instructions
  if (serverName.includes("salesforce")) {
    return `1. Ensure Salesforce MCP server is installed
2. Set SALESFORCE_USERNAME and SALESFORCE_PASSWORD environment variables
3. Add the configuration to your mcp.json file
4. Restart Claude Desktop or VS Code
5. Upload your mcp.json file here to validate`;
  } else if (serverName.includes("github")) {
    return `1. Install GitHub MCP server: npm install -g @modelcontextprotocol/server-github
2. Set GITHUB_TOKEN environment variable
3. Add the configuration to your mcp.json file
4. Restart Claude Desktop or VS Code
5. Upload your mcp.json file here to validate`;
  } else if (serverName.includes("jira") || serverName.includes("atlassian")) {
    return `1. Install Jira MCP server
2. Set JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN environment variables
3. Add the configuration to your mcp.json file
4. Restart Claude Desktop or VS Code
5. Upload your mcp.json file here to validate`;
  } else {
    return `1. Install the MCP server package
2. Configure required environment variables (if any)
3. Add the configuration to your mcp.json file
4. Restart Claude Desktop or VS Code
5. Upload your mcp.json file here to validate`;
  }
}

/**
 * Get the OS-specific path to mcp.json
 */
export function getMCPConfigPath(): string {
  const platform = navigator.platform.toLowerCase();

  if (platform.includes("mac")) {
    return "~/Library/Application Support/Code/User/mcp.json";
  } else if (platform.includes("win")) {
    return "%APPDATA%\\Code\\User\\mcp.json";
  } else {
    return "~/.config/Code/User/mcp.json";
  }
}
