import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { decryptToken, hashToken, isEncryptedToken } from "@/lib/token-encryption";

/**
 * Verify API token
 * Used by CLI to authenticate
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token is required" },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection("api_tokens");

    // Get all active tokens for comparison
    const tokens = await collection.find({ isActive: true }).toArray();

    let tokenDoc = null;
    
    // Hash the incoming token for comparison with old hashed tokens
    const hashedToken = hashToken(token);
    
    // Check each token (both encrypted and old hashed tokens)
    for (const doc of tokens) {
      // Check if stored token is encrypted format
      if (isEncryptedToken(doc.token)) {
        // Try to decrypt and compare
        const decryptedToken = decryptToken(doc.token);
        if (decryptedToken && decryptedToken === token) {
          tokenDoc = doc;
          break;
        }
      } else {
        // Old hashed token - compare hashes
        if (doc.token === hashedToken) {
          tokenDoc = doc;
          break;
        }
      }
    }

    if (!tokenDoc) {
      return NextResponse.json(
        { success: false, error: "Invalid or inactive token" },
        { status: 401 }
      );
    }

    // Check if token is expired
    if (tokenDoc.expiresAt && new Date(tokenDoc.expiresAt) < new Date()) {
      return NextResponse.json(
        { success: false, error: "Token has expired" },
        { status: 401 }
      );
    }

    // Update last used timestamp
    await collection.updateOne(
      { _id: tokenDoc._id },
      {
        $set: {
          lastUsed: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      data: {
        userId: tokenDoc.userId,
        userEmail: tokenDoc.userEmail,
        tokenName: tokenDoc.name,
      },
      message: "Token is valid",
    });
  } catch (error) {
    console.error("Error verifying token:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
