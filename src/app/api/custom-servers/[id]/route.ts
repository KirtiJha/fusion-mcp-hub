import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const db = await getDatabase();
    const customServer = await db.collection("custom_servers").findOne({ id });
    
    if (!customServer) {
      return NextResponse.json(
        { success: false, error: "Custom server not found" },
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
    const { id } = await params;
    
    const db = await getDatabase();
    
    // Remove from custom_servers collection
    const deleteResult = await db.collection("custom_servers").deleteOne({ id });
    
    if (deleteResult.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Custom server not found" },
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