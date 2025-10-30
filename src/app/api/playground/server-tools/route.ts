import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { serverService } from "@/services/server-service";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { serverId } = await request.json();

    if (!serverId) {
      return NextResponse.json(
        { success: false, error: "Server ID is required" },
        { status: 400 }
      );
    }

    // Fetch server details from the database
    const server = await serverService.getServerById(serverId);

    if (!server) {
      return NextResponse.json(
        { success: false, error: "Server not found" },
        { status: 404 }
      );
    }

    // Get tools from the server document
    const tools = server.tools || [];

    const formattedTools = tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: {}, // Tool interface doesn't have inputSchema, use empty object
    }));

    return NextResponse.json({
      success: true,
      tools: formattedTools,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error", tools: [] },
      { status: 500 }
    );
  }
}
