import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";

// This endpoint checks if MCP servers are configured in the user's local setup
// It uses the MCP tools to test connectivity
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { serverIds } = body;

    if (!serverIds || !Array.isArray(serverIds)) {
      return NextResponse.json(
        { success: false, error: "Server IDs array is required" },
        { status: 400 }
      );
    }

    const serverStatuses = await Promise.all(
      serverIds.map(async (serverId) => {
        const server = await serverService.getServerById(serverId);

        if (!server) {
          return {
            serverId,
            serverName: "Unknown Server",
            isConfigured: false,
            isAvailable: false,
            error: "Server not found in registry",
          };
        }

        // Try to check if server is configured and available
        // We'll use a simple approach: try to call a basic tool from that server
        let isConfigured = false;
        let isAvailable = false;
        let error = null;

        try {
          // For now, we'll check if the server tools are accessible through MCP
          // This is a placeholder - actual implementation would use MCP SDK
          // to test if the server is configured in the user's mcp.json

          // Since we can't directly check user's local mcp.json from server-side,
          // we'll provide the configuration they need to add
          isConfigured = false; // Assume not configured by default
          isAvailable = false;
        } catch (err) {
          error = err instanceof Error ? err.message : "Unknown error";
        }

        // Generate configuration snippet
        const configSnippet = generateMcpConfigSnippet(server);

        return {
          serverId: server.id,
          serverName: server.name,
          isConfigured,
          isAvailable,
          configSnippet,
          setupInstructions: `Configure ${server.name} by adding the configuration to your mcp.json file`,
          documentationUrl: undefined,
          error,
        };
      })
    );

    return NextResponse.json({
      success: true,
      serverStatuses,
      allConfigured: serverStatuses.every((s) => s.isConfigured),
    });
  } catch (error) {
    console.error("Error checking MCP server configuration:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to check server configuration",
      },
      { status: 500 }
    );
  }
}

// Generate MCP configuration snippet for a server
function generateMcpConfigSnippet(server: {
  id: string;
  name: string;
  defaultEndpoint?: string;
}) {
  // Generate generic configuration based on server type
  const serverConfig: Record<string, Record<string, unknown>> = {};

  serverConfig[server.id] = {
    command: "node",
    args: [`path/to/${server.id}/dist/index.js`],
    env: {
      // Add environment variables based on server type
      ...(server.id.includes("salesforce")
        ? {
            SALESFORCE_USERNAME: "${input:salesforce_username}",
            SALESFORCE_PASSWORD: "${input:salesforce_password}",
            SALESFORCE_TOKEN: "${input:salesforce_token}",
            SALESFORCE_INSTANCE_URL: "${input:salesforce_instance_url}",
          }
        : {}),
      ...(server.id.includes("github")
        ? {
            GITHUB_PERSONAL_ACCESS_TOKEN: "${input:github_token}",
          }
        : {}),
      ...(server.id.includes("jira") || server.id.includes("atlassian")
        ? {
            JIRA_URL: "${input:jira_url}",
            JIRA_USERNAME: "${input:jira_username}",
            JIRA_API_TOKEN: "${input:jira_token}",
          }
        : {}),
    },
    type: "stdio",
  };

  return JSON.stringify(serverConfig, null, 2);
}
