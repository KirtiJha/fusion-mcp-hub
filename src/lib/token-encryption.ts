import crypto from "crypto";

// Use NextAuth secret as encryption key (already in environment)
// Falls back to a default for development
const getEncryptionKey = () => {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || "fusion-mcp-hub-default-encryption-key-change-in-production";
  // Ensure key is exactly 32 bytes for AES-256
  return crypto.createHash("sha256").update(secret).digest();
};

const ALGORITHM = "aes-256-gcm";

/**
 * Encrypt a token for storage
 */
export function encryptToken(token: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(token, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  // Return iv:encrypted:authTag
  return `${iv.toString("hex")}:${encrypted}:${authTag.toString("hex")}`;
}

/**
 * Check if a string is an encrypted token
 */
export function isEncryptedToken(value: string): boolean {
  const parts = value.split(":");
  return parts.length === 3 && parts.every((part) => /^[0-9a-f]+$/.test(part));
}

/**
 * Decrypt a token for display/copying
 * Returns null if token is not encrypted (old hashed token)
 */
export function decryptToken(encryptedToken: string): string | null {
  try {
    // Check if it's an encrypted token format (iv:encrypted:authTag)
    if (!isEncryptedToken(encryptedToken)) {
      // Old hashed token - cannot be decrypted
      return null;
    }

    const parts = encryptedToken.split(":");
    if (parts.length !== 3) {
      return null;
    }

    const [ivHex, encrypted, authTagHex] = parts;
    const key = getEncryptionKey();
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    console.error("Error decrypting token:", error);
    return null;
  }
}

/**
 * Hash token for verification (used when verifying incoming tokens)
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
