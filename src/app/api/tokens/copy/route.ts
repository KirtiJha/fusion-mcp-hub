import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";
import { decryptToken } from "@/lib/token-encryption";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

/**
 * Get decrypted token for copying
 * Only returns token if user owns it
 */
export async function GET(request: NextRequest) {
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

    // Verify token belongs to user
    const tokenQuery = session.user.email
      ? {
          _id: new ObjectId(tokenId),
          $or: [{ userId: session.user.id }, { userEmail: session.user.email }],
        }
      : {
          _id: new ObjectId(tokenId),
          userId: session.user.id,
        };

    const tokenDoc = await collection.findOne(tokenQuery);

    if (!tokenDoc) {
      return NextResponse.json(
        { success: false, error: "Token not found" },
        { status: 404 }
      );
    }

    // Check if token is active
    if (!tokenDoc.isActive) {
      return NextResponse.json(
        { success: false, error: "Token is inactive" },
        { status: 400 }
      );
    }

    // Check if token is expired
    if (tokenDoc.expiresAt && new Date(tokenDoc.expiresAt) < new Date()) {
      return NextResponse.json(
        { success: false, error: "Token has expired" },
        { status: 400 }
      );
    }

    // Decrypt the token
    const decryptedToken = decryptToken(tokenDoc.token);

    if (!decryptedToken) {
      return NextResponse.json(
        { 
          success: false, 
          error: "This token was created before encryption was enabled and cannot be copied. Please create a new token." 
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        token: decryptedToken,
      },
    });
  } catch (error) {
    console.error("Error retrieving token:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
