import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { auth } from "@/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Get the current user session
    const session = await auth();

    if (!session?.user?.email) {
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
      userEmail: session.user.email, // Ensure user can only access their own servers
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
    // Get the current user session
    const session = await auth();

    if (!session?.user?.email) {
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
      userEmail: session.user.email, // Ensure user can only delete their own servers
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
