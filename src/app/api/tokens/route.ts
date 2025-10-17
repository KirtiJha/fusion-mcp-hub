import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

/**
 * List user's API tokens
 */
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection("api_tokens");

    const tokens = await collection
      .find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    const tokenList = tokens.map((token) => ({
      id: token._id.toString(),
      name: token.name,
      tokenPreview: token.token.substring(0, 10) + "...", // Show first 10 chars of hash
      lastUsed: token.lastUsed?.toISOString(),
      expiresAt: token.expiresAt?.toISOString(),
      createdAt: token.createdAt.toISOString(),
      isActive: token.isActive,
      isExpired:
        token.expiresAt && new Date(token.expiresAt) < new Date()
          ? true
          : false,
    }));

    return NextResponse.json({
      success: true,
      data: tokenList,
    });
  } catch (error) {
    console.error("Error listing tokens:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}

/**
 * Delete (revoke) API token
 */
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const tokenId = searchParams.get("id");

    if (!tokenId) {
      return NextResponse.json(
        { success: false, error: "Token ID is required" },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection("api_tokens");

    // Verify token belongs to user before deleting
    const token = await collection.findOne({
      _id: new ObjectId(tokenId),
      userId: session.user.id,
    });

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token not found" },
        { status: 404 }
      );
    }

    // Soft delete - set isActive to false
    await collection.updateOne(
      { _id: new ObjectId(tokenId) },
      {
        $set: {
          isActive: false,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: "Token revoked successfully",
    });
  } catch (error) {
    console.error("Error deleting token:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
