import { NextRequest } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { decryptToken, hashToken, isEncryptedToken } from "@/lib/token-encryption";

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
