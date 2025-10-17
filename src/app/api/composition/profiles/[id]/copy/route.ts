import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getProjectProfilesCollection } from "@/lib/db/mongodb";
import { WorkspaceService } from "@/services/workspaceService";
import { ObjectId } from "mongodb";

// POST - Copy a project profile to another workspace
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

    if (!targetWorkspaceId) {
      return NextResponse.json(
        { success: false, error: "Target workspace ID is required" },
        { status: 400 }
      );
    }

    const collection = await getProjectProfilesCollection();

    // Find the source profile
    const sourceProfile = await collection.findOne({
      _id: new ObjectId(id),
      userEmail: session.user.email,
    });

    if (!sourceProfile) {
      return NextResponse.json(
        { success: false, error: "Project profile not found" },
        { status: 404 }
      );
    }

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

    // Create a copy with updated workspace
    // Important: Remove _id and explicitly set workspaceId to avoid carrying over old workspace
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, workspaceId: oldWorkspaceId, ...profileData } = sourceProfile;

    const newProfile = {
      ...profileData,
      name: `${sourceProfile.name} (Copy)`,
      workspaceId: targetWorkspaceId, // Explicitly set to target workspace
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(newProfile);

    // Log activity in target workspace
    await WorkspaceService.logActivity({
      workspaceId: targetWorkspaceId,
      userId: session.user.id!,
      userName: session.user.name || session.user.email || "Unknown",
      action: "profile_created",
      targetType: "profile",
      targetId: result.insertedId.toString(),
      targetName: newProfile.name,
      description: `Copied profile "${sourceProfile.name}" from another workspace`,
      metadata: {
        copiedFrom: sourceProfile._id.toString(),
        originalName: sourceProfile.name,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...newProfile,
        _id: result.insertedId.toString(),
      },
      message: "Project profile copied successfully",
    });
  } catch (error) {
    console.error("❌ Error copying project profile:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to copy project profile",
      },
      { status: 500 }
    );
  }
}
