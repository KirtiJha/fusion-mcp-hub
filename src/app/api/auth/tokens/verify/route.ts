import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import crypto from "crypto";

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

    // Hash the provided token to compare with stored hash
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const db = await getDatabase();
    const collection = db.collection("api_tokens");

    // Find token by hash
    const tokenDoc = await collection.findOne({
      token: hashedToken,
      isActive: true,
    });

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
