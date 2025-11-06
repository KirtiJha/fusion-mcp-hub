import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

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

    // Query by both userId and email to handle different session formats
    const query = session.user.email
      ? {
          $or: [{ userId: session.user.id }, { userEmail: session.user.email }],
        }
      : { userId: session.user.id };

    const tokens = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    // Filter out expired and inactive tokens - only show active, non-expired tokens
    const currentDate = new Date();
    const tokenList = tokens
      .filter((token) => {
        // Filter out inactive tokens
        if (!token.isActive) {
          return false;
        }
        // Filter out expired tokens
        if (token.expiresAt && new Date(token.expiresAt) < currentDate) {
          return false;
        }
        return true;
      })
      .map((token) => ({
        id: token._id.toString(),
        name: token.name,
        tokenPreview: token.token.substring(0, 10) + "...", // Show first 10 chars of hash
        lastUsed: token.lastUsed?.toISOString(),
        expiresAt: token.expiresAt?.toISOString(),
        createdAt: token.createdAt.toISOString(),
        isActive: token.isActive,
        isExpired: false, // All shown tokens are non-expired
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
    // Query by both userId and email to handle different session formats
    const tokenQuery = session.user.email
      ? {
          _id: new ObjectId(tokenId),
          $or: [{ userId: session.user.id }, { userEmail: session.user.email }],
        }
      : {
          _id: new ObjectId(tokenId),
          userId: session.user.id,
        };

    const token = await collection.findOne(tokenQuery);

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token not found" },
        { status: 404 }
      );
    }

    // Hard delete - remove from MongoDB completely
    await collection.deleteOne({
      _id: new ObjectId(tokenId),
    });

    return NextResponse.json({
      success: true,
      message: "Token deleted successfully",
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
