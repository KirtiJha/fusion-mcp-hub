import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { generateServerPackage } from "@/lib/custom-server";
import type {
  CustomServerConfig,
  SelectedServer,
  SelectedTool,
  ChangeHistoryEntry,
} from "@/types/custom-server";

interface ServerDocument {
  id: string;
  name: string;
  description: string;
  category: string | null;
  icon: string | null;
  color: string | null;
  selectedServers: SelectedServer[];
  deploymentConfig: CustomServerConfig["deploymentConfig"];
  version: string;
  changeHistory?: ChangeHistoryEntry[];
  [key: string]: unknown;
}

// Helper function to increment version
function incrementVersion(currentVersion: string): string {
  const parts = currentVersion.split(".");
  const patch = parseInt(parts[2] || "0") + 1;
  return `${parts[0] || "1"}.${parts[1] || "0"}.${patch}`;
}

// POST - Rollback to a previous version
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.email || !session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const { targetVersion } = await request.json();

    if (!targetVersion) {
      return NextResponse.json(
        { success: false, error: "Target version is required" },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // Find existing server and verify ownership
    const existingServer = await db.collection("custom_servers").findOne({
      id,
      userEmail: session.user.email,
    });

    if (!existingServer) {
      return NextResponse.json(
        {
          success: false,
          error: "Custom server not found or you don't have access to it",
        },
        { status: 404 }
      );
    }

    const serverDoc = existingServer as unknown as ServerDocument;

    // Find the target version in history
    const targetHistoryEntry = serverDoc.changeHistory?.find(
      (entry) => entry.version === targetVersion
    );

    if (!targetHistoryEntry || !targetHistoryEntry.previousVersion) {
      return NextResponse.json(
        {
          success: false,
          error: `Version ${targetVersion} not found in history or has no previous state`,
        },
        { status: 404 }
      );
    }

    // Get the configuration from the target version
    const rollbackConfig = targetHistoryEntry.previousVersion;

    // Validate the rollback configuration has required data
    if (!rollbackConfig) {
      return NextResponse.json(
        {
          success: false,
          error: "No previous configuration found in this version",
        },
        { status: 400 }
      );
    }

    if (
      !rollbackConfig.selectedServers ||
      rollbackConfig.selectedServers.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Rollback configuration has no servers selected",
        },
        { status: 400 }
      );
    }

    // Increment version for the rollback
    const newVersion = incrementVersion(serverDoc.version);

    // Prepare the selected tools for regeneration
    const selectedServers = rollbackConfig.selectedServers || [];
    const selectedTools =
      selectedServers.flatMap((server: SelectedServer) =>
        server.tools.map((tool: SelectedTool) => ({
          ...tool,
          serverId: server.serverId,
          serverName: server.serverName,
        }))
      ) || [];

    // Build full configuration for regeneration
    const fullConfig: CustomServerConfig = {
      id: serverDoc.id,
      userId: serverDoc.userId as string,
      userEmail: (serverDoc.userEmail as string) || session.user.email || "",
      name: rollbackConfig.name || serverDoc.name,
      description: rollbackConfig.description || serverDoc.description,
      category: serverDoc.category || "Custom",
      icon: serverDoc.icon || "🚀",
      color: serverDoc.color || "#3B82F6",
      workspaceId: serverDoc.workspaceId as string | undefined,
      selectedServers,
      selectedTools,
      deploymentConfig:
        rollbackConfig.deploymentConfig || serverDoc.deploymentConfig,
      connectionModes: serverDoc.connectionModes || {
        websocket: {
          enabled: true,
          port: serverDoc.deploymentConfig.port,
          endpoint: "/ws",
          description: "WebSocket connection",
        },
        http: {
          enabled: true,
          port: serverDoc.deploymentConfig.port,
          description: "HTTP SSE connection",
        },
      },
      version: newVersion,
      createdAt: serverDoc.createdAt as Date,
      updatedAt: new Date(),
      lastModifiedBy: session.user.id,
      lastModifiedByEmail: session.user.email || "",
      lastModifiedAt: new Date(),
      status: "generated" as const,
    };

    // Regenerate the server package with rolled-back configuration
    const generatedFiles = generateServerPackage(fullConfig);

    // Create new history entry for the rollback
    const rollbackHistoryEntry: ChangeHistoryEntry = {
      version: newVersion,
      modifiedBy: session.user.id,
      modifiedByEmail: session.user.email,
      modifiedAt: new Date(),
      changes: `Rolled back to version ${targetVersion}`,
      changeDetails: {
        nameChanged: rollbackConfig.name !== serverDoc.name,
        descriptionChanged:
          rollbackConfig.description !== serverDoc.description,
        configChanged: true,
      },
      previousVersion: {
        name: serverDoc.name,
        description: serverDoc.description,
        selectedServers: serverDoc.selectedServers,
        deploymentConfig: serverDoc.deploymentConfig,
      },
    };

    // Update the server in database
    const updateResult = await db.collection("custom_servers").updateOne(
      { id, userEmail: session.user.email },
      {
        $set: {
          name: rollbackConfig.name || serverDoc.name,
          description: rollbackConfig.description || serverDoc.description,
          selectedServers: rollbackConfig.selectedServers,
          deploymentConfig: rollbackConfig.deploymentConfig,
          version: newVersion,
          updatedAt: new Date(),
          lastModifiedBy: session.user.id,
          lastModifiedByEmail: session.user.email,
          lastModifiedAt: new Date(),
          serverCode: generatedFiles.serverCode,
          packageJson: generatedFiles.packageJson,
          mcpConfig: generatedFiles.mcpConfig,
          readme: generatedFiles.readme,
          httpTransport: generatedFiles.httpTransport,
        },
        $push: {
          changeHistory: rollbackHistoryEntry as never,
        },
      }
    );

    if (updateResult.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Failed to rollback server" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Successfully rolled back to version ${targetVersion}`,
      data: {
        id: serverDoc.id,
        name: rollbackConfig.name || serverDoc.name,
        version: newVersion,
        rolledBackFrom: serverDoc.version,
        rolledBackTo: targetVersion,
        downloadUrl: `/api/custom-servers/${serverDoc.id}/download`,
      },
      version: newVersion,
      changes: `Rolled back to version ${targetVersion}`,
    });
  } catch (error) {
    console.error("Error rolling back custom server:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to rollback server",
      },
      { status: 500 }
    );
  }
}
