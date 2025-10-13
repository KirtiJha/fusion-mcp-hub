import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getProjectProfilesCollection } from "@/lib/db/mongodb";

// GET - Fetch a specific project profile
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const collection = await getProjectProfilesCollection();
    const profile = await collection.findOne({
      id: id,
      userEmail: session.user.email,
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Project profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...profile,
        _id: profile._id.toString(),
      },
    });
  } catch (error) {
    console.error("Error fetching project profile:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch project profile",
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete a project profile
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const collection = await getProjectProfilesCollection();

    // First verify the profile exists and belongs to the user
    const profile = await collection.findOne({
      id: id,
      userEmail: session.user.email,
    });

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Project profile not found" },
        { status: 404 }
      );
    }

    // Delete the profile
    const result = await collection.deleteOne({
      id: id,
      userEmail: session.user.email,
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Failed to delete project profile" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Project profile deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting project profile:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete project profile",
      },
      { status: 500 }
    );
  }
}

// PATCH - Update a project profile
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const collection = await getProjectProfilesCollection();

    // First verify the profile exists and belongs to the user
    const existingProfile = await collection.findOne({
      id: id,
      userEmail: session.user.email,
    });

    if (!existingProfile) {
      return NextResponse.json(
        { success: false, error: "Project profile not found" },
        { status: 404 }
      );
    }

    // Update the profile
    const result = await collection.updateOne(
      {
        id: id,
        userEmail: session.user.email,
      },
      {
        $set: {
          ...body,
          updatedAt: new Date(),
        },
      }
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Failed to update project profile" },
        { status: 500 }
      );
    }

    // Fetch the updated profile
    const updatedProfile = await collection.findOne({
      id: id,
      userId: session.user.id,
    });

    return NextResponse.json({
      success: true,
      data: {
        ...updatedProfile,
        _id: updatedProfile?._id.toString(),
      },
      message: "Project profile updated successfully",
    });
  } catch (error) {
    console.error("Error updating project profile:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update project profile",
      },
      { status: 500 }
    );
  }
}
