import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { WorkspaceService } from "@/services/workspaceService";
import { ObjectId } from "mongodb";

// POST - Copy a custom server to another workspace
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { targetWorkspaceId } = body;

    console.log("DEBUG Copy server request:", {
      serverId: id,
      userEmail: session.user.email,
      targetWorkspaceId,
    });

    if (!targetWorkspaceId) {
      return NextResponse.json(
        { success: false, error: "Target workspace ID is required" },
        { status: 400 }
      );
    }

    // Use the correct collection name: custom_servers (not custom_mcp_servers)
    const db = await getDatabase();
    const collection = db.collection("custom_servers");

    // Debug: Show all servers for this user
    const allUserServers = await collection
      .find({ userEmail: session.user.email })
      .toArray();
    console.log(
      "DEBUG All servers for user:",
      allUserServers.map((s) => ({
        _id: s._id?.toString(),
        id: s.id,
        name: s.name,
      }))
    );
    console.log("DEBUG Looking for id:", id);

    // Find the source server - try both _id (MongoDB ObjectId) and custom id field
    let sourceServer = await collection.findOne({
      id,
      userEmail: session.user.email,
    });
    console.log("DEBUG Found by id field?", sourceServer ? "YES" : "NO");

    // If not found, try as MongoDB _id
    if (!sourceServer && ObjectId.isValid(id)) {
      console.log("DEBUG Trying as MongoDB _id...");
      sourceServer = await collection.findOne({
        _id: new ObjectId(id),
        userEmail: session.user.email,
      });
      console.log("DEBUG Found by _id field?", sourceServer ? "YES" : "NO");
    }

    if (!sourceServer) {
      return NextResponse.json(
        { success: false, error: "Custom server not found" },
        { status: 404 }
      );
    }

    console.log("DEBUG Server found:", {
      _id: sourceServer._id,
      id: sourceServer.id,
      name: sourceServer.name,
    });

    // Verify user has access to target workspace
    const isMember = await WorkspaceService.isWorkspaceMember(
      targetWorkspaceId,
      session.user.id!
    );

    if (!isMember) {
      return NextResponse.json(
        { success: false, error: "No access to target workspace" },
        { status: 403 }
      );
    }

    // Create a copy with new ID and updated workspace
    // Important: Remove _id and explicitly set workspaceId to avoid carrying over old workspace
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, workspaceId: oldWorkspaceId, ...serverData } = sourceServer;

    const newServer = {
      ...serverData,
      id: `custom_server_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      name: `${sourceServer.name} (Copy)`,
      workspaceId: targetWorkspaceId, // Explicitly set to target workspace
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    console.log("DEBUG Creating copy with workspaceId:", newServer.workspaceId);

    const result = await collection.insertOne(newServer);

    // Log activity in target workspace
    await WorkspaceService.logActivity({
      workspaceId: targetWorkspaceId,
      userId: session.user.id!,
      userName: session.user.name || session.user.email || "Unknown",
      action: "server_created",
      targetType: "server",
      targetId: newServer.id,
      targetName: newServer.name,
      description: `Copied custom server "${sourceServer.name}" from another workspace`,
      metadata: {
        copiedFrom: sourceServer.id,
        originalName: sourceServer.name,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...newServer,
        _id: result.insertedId.toString(),
      },
      message: "Custom server copied successfully",
    });
  } catch (error) {
    console.error("ERROR copying custom server:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to copy custom server",
      },
      { status: 500 }
    );
  }
}
