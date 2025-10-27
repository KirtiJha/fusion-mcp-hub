import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db/mongodb";
import crypto from "crypto";
import { encryptToken } from "@/lib/token-encryption";

/**
 * Generate API token
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, expiresInDays } = body;

    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Token name is required" },
        { status: 400 }
      );
    }

    // Generate a secure random token with mcp_ prefix
    const randomPart = crypto.randomBytes(32).toString("hex");
    const token = `mcp_${randomPart}`;

    // Encrypt the token for storage (we can decrypt it later for copying)
    const encryptedToken = encryptToken(token);

    // Calculate expiration date if specified
    let expiresAt: Date | undefined;
    if (expiresInDays && expiresInDays > 0) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + expiresInDays);
    }

    const db = await getDatabase();
    const collection = db.collection("api_tokens");

    // Create token document
    const tokenDoc = {
      userId: session.user.id,
      userEmail: session.user.email,
      name: name.trim(),
      token: encryptedToken, // Store encrypted version
      lastUsed: null,
      expiresAt: expiresAt || null,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
    };

    const result = await collection.insertOne(tokenDoc);

    return NextResponse.json({
      success: true,
      data: {
        id: result.insertedId.toString(),
        name: tokenDoc.name,
        token: token, // Return plain token ONLY on creation
        tokenPreview: token.substring(0, 10) + "...",
        expiresAt: expiresAt?.toISOString(),
        createdAt: tokenDoc.createdAt.toISOString(),
        isActive: true,
      },
      message:
        "API token created successfully. Save this token - it will not be shown again.",
    });
  } catch (error) {
    console.error("Error generating API token:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
