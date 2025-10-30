import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { MCPClientManager } from "@/lib/playground/mcp-client";
import { PlaygroundServerConfig } from "@/types/playground";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Single tool call endpoint for server-side execution
 * Used when connection mode is "server-side"
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      serverConfig,
      toolName,
      args,
    }: {
      serverConfig: PlaygroundServerConfig;
      toolName: string;
      args: Record<string, unknown>;
    } = body;

    // Validate inputs
    if (!serverConfig || !toolName) {
      return NextResponse.json(
        { error: "Server config and tool name are required" },
        { status: 400 }
      );
    }

    // Only allow server-side connections
    if (serverConfig.connectionMode !== "server-side") {
      return NextResponse.json(
        {
          error: "This endpoint only supports server-side connections. Use client-side API for local servers.",
        },
        { status: 400 }
      );
    }

    const mcpManager = new MCPClientManager();

    try {
      // Connect to the server
      console.log(
        `[Tool Call API] Connecting to server: ${serverConfig.server.name}`
      );
      await mcpManager.connectServer(serverConfig);

      // Call the tool
      console.log(`[Tool Call API] Calling tool: ${toolName}`, args);
      const result = await mcpManager.callTool(
        serverConfig.server.id,
        toolName,
        args
      );

      // Cleanup
      await mcpManager.disconnectServer(serverConfig.server.id);

      return NextResponse.json({
        success: true,
        result,
      });
    } catch (error) {
      await mcpManager.disconnectServer(serverConfig.server.id);
      console.error("[Tool Call API] Error:", error);

      return NextResponse.json(
        {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("[Tool Call API] Request error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
