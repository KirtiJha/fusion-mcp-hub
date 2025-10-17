import { NextRequest } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import crypto from "crypto";

export interface TokenVerificationResult {
  valid: boolean;
  userId?: string;
  userEmail?: string;
  tokenName?: string;
  error?: string;
}

/**
 * Verify API token from Authorization header
 * Used in API routes to authenticate CLI requests
 */
export async function verifyApiToken(
  request: NextRequest
): Promise<TokenVerificationResult> {
  try {
    const authHeader = request.headers.get("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return {
        valid: false,
        error: "No token provided",
      };
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix

    // Hash the token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const db = await getDatabase();
    const collection = db.collection("api_tokens");

    // Find token by hash
    const tokenDoc = await collection.findOne({
      token: hashedToken,
      isActive: true,
    });

    if (!tokenDoc) {
      return {
        valid: false,
        error: "Invalid or inactive token",
      };
    }

    // Check expiration
    if (tokenDoc.expiresAt && new Date(tokenDoc.expiresAt) < new Date()) {
      return {
        valid: false,
        error: "Token has expired",
      };
    }

    // Update last used timestamp (don't await to avoid slowing down request)
    collection.updateOne(
      { _id: tokenDoc._id },
      {
        $set: {
          lastUsed: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    return {
      valid: true,
      userId: tokenDoc.userId,
      userEmail: tokenDoc.userEmail,
      tokenName: tokenDoc.name,
    };
  } catch (error) {
    console.error("Error verifying API token:", error);
    return {
      valid: false,
      error: "Token verification failed",
    };
  }
}
