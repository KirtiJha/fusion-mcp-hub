import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { auth } from "@/auth";
import { verifyApiToken } from "@/lib/auth/token-utils";
import { WorkspaceService } from "@/services/workspaceService";
import {
  UpdateCustomServerRequest,
  ChangeHistoryEntry,
  SelectedServer,
  SelectedTool,
  CustomServerConfig,
} from "@/types/custom-server";
import {
  generateServerPackage,
  validateConfiguration,
  createPackageFiles,
} from "@/lib/custom-server";

interface ServerDocument {
  id: string;
  name: string;
  description: string;
  version?: string;
  selectedServers?: SelectedServer[];
  deploymentConfig?: {
    type: "local" | "remote";
    port: number;
    bridgePort: number;
    healthEndpoint: string;
    toolsEndpoint: string;
  };
  workspaceId?: string;
  userEmail: string;
}

// Helper function to increment version
function incrementVersion(currentVersion: string): string {
  const parts = currentVersion.split(".");
  const patch = parseInt(parts[2] || "0") + 1;
  return `${parts[0] || "1"}.${parts[1] || "0"}.${patch}`;
}

// Helper function to detect changes
function detectChanges(
  oldServer: ServerDocument,
  newData: UpdateCustomServerRequest
) {
  const changes: string[] = [];
  const changeDetails: ChangeHistoryEntry["changeDetails"] = {};

  if (newData.name && newData.name !== oldServer.name) {
    changes.push(`Name: "${oldServer.name}" → "${newData.name}"`);
    changeDetails.nameChanged = true;
  }

  if (newData.description && newData.description !== oldServer.description) {
    changes.push("Description updated");
    changeDetails.descriptionChanged = true;
  }

  if (newData.selectedServers) {
    const oldServerIds = new Set(
      oldServer.selectedServers?.map((s: SelectedServer) => s.serverId) || []
    );
    const newServerIds = new Set(
      newData.selectedServers.map((s) => s.serverId)
    );

    const added = newData.selectedServers.filter(
      (s) => !oldServerIds.has(s.serverId)
    );
    const removed =
      oldServer.selectedServers?.filter(
        (s: SelectedServer) => !newServerIds.has(s.serverId)
      ) || [];

    if (added.length > 0) {
      changeDetails.serversAdded = added.map((s) => s.serverName);
      changes.push(
        `Added ${added.length} server(s): ${added
          .map((s) => s.serverName)
          .join(", ")}`
      );
    }

    if (removed.length > 0) {
      changeDetails.serversRemoved = removed.map(
        (s: SelectedServer) => s.serverName
      );
      changes.push(
        `Removed ${removed.length} server(s): ${removed
          .map((s: SelectedServer) => s.serverName)
          .join(", ")}`
      );
    }

    // Check for tool changes
    const oldTools =
      oldServer.selectedServers?.flatMap((s: SelectedServer) =>
        s.tools.map((t: SelectedTool) => t.name)
      ) || [];
    const newTools = newData.selectedServers.flatMap((s) =>
      s.tools.map((t) => t.name)
    );
    const addedTools = newTools.filter((t) => !oldTools.includes(t));
    const removedTools = oldTools.filter((t: string) => !newTools.includes(t));

    if (addedTools.length > 0) {
      changeDetails.toolsAdded = addedTools;
      changes.push(`Added ${addedTools.length} tool(s)`);
    }

    if (removedTools.length > 0) {
      changeDetails.toolsRemoved = removedTools;
      changes.push(`Removed ${removedTools.length} tool(s)`);
    }
  }

  if (newData.deploymentConfig) {
    const configChanged =
      JSON.stringify(oldServer.deploymentConfig) !==
      JSON.stringify({
        ...oldServer.deploymentConfig,
        ...newData.deploymentConfig,
      });
    if (configChanged) {
      changes.push("Deployment configuration updated");
      changeDetails.configChanged = true;
    }
  }

  return { changes: changes.join("; ") || "Minor updates", changeDetails };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Try API token authentication first (for CLI)
    const tokenResult = await verifyApiToken(request);
    let userEmail: string | undefined;

    if (tokenResult.valid) {
      // CLI authentication via API token
      userEmail = tokenResult.userEmail;
    } else {
      // Try NextAuth session (for web UI)
      const session = await auth();
      if (session?.user?.email) {
        userEmail = session.user.email;
      }
    }

    if (!userEmail) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const db = await getDatabase();

    // Find server and verify ownership
    const customServer = await db.collection("custom_servers").findOne({
      id,
      userEmail, // Ensure user can only access their own servers
    });

    if (!customServer) {
      return NextResponse.json(
        {
          success: false,
          error: "Custom server not found or you don't have access to it",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: customServer,
    });
  } catch (error) {
    console.error("Error fetching custom server:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch custom server" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Try API token authentication first (for CLI)
    const tokenResult = await verifyApiToken(request);
    let userEmail: string | undefined;

    if (tokenResult.valid) {
      // CLI authentication via API token
      userEmail = tokenResult.userEmail;
    } else {
      // Try NextAuth session (for web UI)
      const session = await auth();
      if (session?.user?.email) {
        userEmail = session.user.email;
      }
    }

    if (!userEmail) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const db = await getDatabase();

    // Remove from custom_servers collection, but only if user owns it
    const deleteResult = await db.collection("custom_servers").deleteOne({
      id,
      userEmail, // Ensure user can only delete their own servers
    });

    if (deleteResult.deletedCount === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Custom server not found or you don't have permission to delete it",
        },
        { status: 404 }
      );
    }

    // Also remove from main servers collection
    await db.collection("mcp_servers").deleteOne({ customServerId: id });

    return NextResponse.json({
      success: true,
      message: "Custom server deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting custom server:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete custom server" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Try API token authentication first (for CLI)
    const tokenResult = await verifyApiToken(request);
    let userEmail: string | undefined;
    let userId: string | undefined;
    let userName: string | undefined;

    if (tokenResult.valid) {
      // CLI authentication via API token
      userEmail = tokenResult.userEmail;
      userId = tokenResult.userId;
      userName = tokenResult.userEmail; // Use email as fallback for userName
    } else {
      // Try NextAuth session (for web UI)
      const session = await auth();
      if (session?.user?.email && session?.user?.id) {
        userEmail = session.user.email;
        userId = session.user.id;
        userName = session.user.name || session.user.email;
      }
    }

    if (!userEmail || !userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const updateData: UpdateCustomServerRequest = await request.json();

    const db = await getDatabase();

    // Find existing server and verify ownership
    const existingServer = await db.collection("custom_servers").findOne({
      id,
      userEmail,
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

    // Cast to ServerDocument for type safety
    const serverDoc = existingServer as unknown as ServerDocument;

    // Check if name has changed - if so, create new server instead of updating
    const isNameChanged =
      updateData.name && updateData.name !== existingServer.name;

    if (isNameChanged) {
      // Create a new server (fork behavior)
      const newServerId = `custom-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      // Build full configuration for new server
      const selectedServers =
        updateData.selectedServers || existingServer.selectedServers;
      const selectedTools =
        selectedServers?.flatMap((server: SelectedServer) =>
          server.tools.map((tool: SelectedTool) => ({
            ...tool,
            serverId: server.serverId,
            serverName: server.serverName,
          }))
        ) || [];

      const newServerConfig: CustomServerConfig = {
        id: newServerId,
        userId: userId,
        userEmail: userEmail,
        name: updateData.name!, // We already checked it exists above
        description: updateData.description || existingServer.description,
        category: updateData.category || existingServer.category || "Custom",
        icon: updateData.icon || existingServer.icon || "🚀",
        color: updateData.color || existingServer.color || "#3b82f6",
        version: "1.0.0", // New server starts at 1.0.0
        selectedServers: selectedServers || [],
        selectedTools,
        deploymentConfig: {
          type: (updateData.deploymentConfig?.type ||
            existingServer.deploymentConfig?.type ||
            "local") as "local" | "remote",
          port:
            updateData.deploymentConfig?.port ||
            existingServer.deploymentConfig?.port ||
            3000,
          bridgePort:
            updateData.deploymentConfig?.bridgePort ||
            existingServer.deploymentConfig?.bridgePort ||
            3001,
          healthEndpoint:
            updateData.deploymentConfig?.healthEndpoint ||
            existingServer.deploymentConfig?.healthEndpoint ||
            "/health",
          toolsEndpoint:
            updateData.deploymentConfig?.toolsEndpoint ||
            existingServer.deploymentConfig?.toolsEndpoint ||
            "/tools",
        },
        connectionModes: existingServer.connectionModes || {
          http: {
            enabled: true,
            port:
              updateData.deploymentConfig?.port ||
              existingServer.deploymentConfig?.port ||
              3000,
            healthEndpoint:
              updateData.deploymentConfig?.healthEndpoint || "/health",
            toolsEndpoint:
              updateData.deploymentConfig?.toolsEndpoint || "/tools",
            description: "HTTP mode",
          },
        },
        status: "generated" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        workspaceId: updateData.workspaceId || existingServer.workspaceId,
      };

      // Validate new configuration
      const validation = validateConfiguration(newServerConfig);
      if (!validation.isValid) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid configuration",
            validationErrors: validation.errors,
          },
          { status: 400 }
        );
      }

      // Generate server package
      const generatedFiles = generateServerPackage(newServerConfig);
      const packageFiles = createPackageFiles(generatedFiles);

      // Create new server document
      const newServerDoc = {
        ...newServerConfig,
        generatedFiles: packageFiles,
        mcpConfig: generatedFiles.mcpConfig,
        serverUrl: `http://localhost:${newServerConfig.deploymentConfig.port}`,
        healthEndpoint: `http://localhost:${newServerConfig.deploymentConfig.port}${newServerConfig.deploymentConfig.healthEndpoint}`,
        toolsEndpoint: `http://localhost:${newServerConfig.deploymentConfig.port}${newServerConfig.deploymentConfig.toolsEndpoint}`,
      };

      // Insert new server
      await db.collection("custom_servers").insertOne(newServerDoc);

      // Log activity
      if (newServerConfig.workspaceId) {
        try {
          await WorkspaceService.logActivity({
            workspaceId: newServerConfig.workspaceId,
            userId: userId!,
            userName: userName || userEmail!,
            action: "server_created",
            targetType: "server",
            targetId: newServerId,
            targetName: updateData.name,
            description: `Forked from "${existingServer.name}"`,
          });
        } catch (activityError) {
          console.error("Failed to log workspace activity:", activityError);
        }
      }

      return NextResponse.json({
        success: true,
        message:
          "New server created successfully (name changed - server was forked)",
        isNewServer: true,
        data: {
          ...newServerDoc,
          downloadUrl: `/api/custom-servers/${newServerId}/download`,
          mcpConfig: generatedFiles.mcpConfig,
        },
        version: "1.0.0",
        changes: `Forked from "${existingServer.name}" with new name "${updateData.name}"`,
      });
    }

    // Continue with update logic if name hasn't changed
    // Detect what changed
    const { changes, changeDetails } = detectChanges(serverDoc, updateData);

    // Increment version
    const newVersion = incrementVersion(existingServer.version || "1.0.0");

    // Create change history entry
    const historyEntry: ChangeHistoryEntry = {
      version: newVersion,
      modifiedBy: userId!,
      modifiedByEmail: userEmail!,
      modifiedAt: new Date(),
      changes: updateData.changeDescription || changes,
      changeDetails,
      previousVersion: {
        name: existingServer.name,
        description: existingServer.description,
        selectedServers: existingServer.selectedServers,
        deploymentConfig: existingServer.deploymentConfig,
      },
    };

    // Prepare update object
    const now = new Date();
    const updateObject: Record<string, unknown> = {
      updatedAt: now,
      lastModifiedBy: userId!,
      lastModifiedByEmail: userEmail!,
      lastModifiedAt: now,
      version: newVersion,
    };

    // Add fields that are being updated
    if (updateData.name !== undefined) updateObject.name = updateData.name;
    if (updateData.description !== undefined)
      updateObject.description = updateData.description;
    if (updateData.category !== undefined)
      updateObject.category = updateData.category;
    if (updateData.icon !== undefined) updateObject.icon = updateData.icon;
    if (updateData.color !== undefined) updateObject.color = updateData.color;
    if (updateData.workspaceId !== undefined)
      updateObject.workspaceId = updateData.workspaceId;

    if (updateData.selectedServers !== undefined) {
      updateObject.selectedServers = updateData.selectedServers;
    }

    if (updateData.deploymentConfig !== undefined) {
      updateObject.deploymentConfig = {
        ...existingServer.deploymentConfig,
        ...updateData.deploymentConfig,
      };
    }

    // Build full configuration for regeneration
    const selectedServers =
      updateData.selectedServers !== undefined
        ? updateData.selectedServers
        : existingServer.selectedServers;
    const selectedTools =
      selectedServers?.flatMap((server: SelectedServer) =>
        server.tools.map((tool: SelectedTool) => ({
          ...tool,
          serverId: server.serverId,
          serverName: server.serverName,
        }))
      ) || [];

    const fullConfig: CustomServerConfig = {
      id: existingServer.id,
      userId: userId!,
      userEmail: userEmail!,
      name:
        updateData.name !== undefined ? updateData.name : existingServer.name,
      description:
        updateData.description !== undefined
          ? updateData.description
          : existingServer.description,
      category:
        updateData.category !== undefined
          ? updateData.category
          : existingServer.category || "Custom",
      icon:
        updateData.icon !== undefined
          ? updateData.icon
          : existingServer.icon || "🚀",
      color:
        updateData.color !== undefined
          ? updateData.color
          : existingServer.color || "#3b82f6",
      version: newVersion,
      selectedServers: selectedServers || [],
      selectedTools,
      deploymentConfig: {
        type: (updateData.deploymentConfig?.type ||
          existingServer.deploymentConfig?.type ||
          "local") as "local" | "remote",
        port:
          updateData.deploymentConfig?.port ||
          existingServer.deploymentConfig?.port ||
          3000,
        bridgePort:
          updateData.deploymentConfig?.bridgePort ||
          existingServer.deploymentConfig?.bridgePort ||
          3001,
        healthEndpoint:
          updateData.deploymentConfig?.healthEndpoint ||
          existingServer.deploymentConfig?.healthEndpoint ||
          "/health",
        toolsEndpoint:
          updateData.deploymentConfig?.toolsEndpoint ||
          existingServer.deploymentConfig?.toolsEndpoint ||
          "/tools",
      },
      connectionModes: existingServer.connectionModes || {
        http: {
          enabled: true,
          port:
            updateData.deploymentConfig?.port ||
            existingServer.deploymentConfig?.port ||
            3000,
          healthEndpoint:
            updateData.deploymentConfig?.healthEndpoint || "/health",
          toolsEndpoint: updateData.deploymentConfig?.toolsEndpoint || "/tools",
          description: "HTTP mode",
        },
      },
      status: "generated" as const,
      createdAt: existingServer.createdAt || new Date(),
      updatedAt: new Date(),
      lastModifiedBy: userId!,
      lastModifiedByEmail: userEmail!,
      lastModifiedAt: new Date(),
      changeHistory: [...(existingServer.changeHistory || []), historyEntry],
    };

    // Validate updated configuration
    const validation = validateConfiguration(fullConfig);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid configuration",
          validationErrors: validation.errors,
        },
        { status: 400 }
      );
    }

    // Regenerate server package with updated configuration
    const generatedFiles = generateServerPackage(fullConfig);
    const packageFiles = createPackageFiles(generatedFiles);

    // Store generated files in the update object
    updateObject.generatedFiles = packageFiles;
    updateObject.mcpConfig = generatedFiles.mcpConfig;

    // Update the server with both $set and $push operations
    const result = await db.collection("custom_servers").updateOne(
      { id, userEmail: userEmail },
      {
        $set: updateObject,
        $push: {
          changeHistory: historyEntry as never,
        },
      }
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Failed to update custom server" },
        { status: 500 }
      );
    }

    // Get updated server
    const updatedServer = await db.collection("custom_servers").findOne({ id });

    // Log activity if workspace is associated
    if (existingServer.workspaceId) {
      try {
        await WorkspaceService.logActivity({
          workspaceId: existingServer.workspaceId,
          userId: userId!,
          userName: userName || userEmail!,
          action: "server_updated",
          targetType: "server",
          targetId: id,
          targetName: updateData.name || existingServer.name,
          description: changes,
        });
      } catch (activityError) {
        console.error("Failed to log workspace activity:", activityError);
        // Don't fail the request if activity logging fails
      }
    }

    return NextResponse.json({
      success: true,
      message: "Custom server updated and regenerated successfully",
      data: {
        ...updatedServer,
        downloadUrl: `/api/custom-servers/${id}/download`,
        mcpConfig: generatedFiles.mcpConfig,
      },
      version: newVersion,
      changes,
      changeDetails: {
        addedServers: changeDetails.serversAdded || [],
        removedServers: changeDetails.serversRemoved || [],
        addedTools: changeDetails.toolsAdded || [],
        removedTools: changeDetails.toolsRemoved || [],
      },
    });
  } catch (error) {
    console.error("Error updating custom server:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update custom server" },
      { status: 500 }
    );
  }
}
