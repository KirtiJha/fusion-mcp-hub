/**
 * API Token Types
 * For CLI authentication
 */

export interface ApiToken {
  id: string;
  userId: string;
  userEmail: string;
  name: string; // User-friendly name for the token
  token: string; // The actual token (hashed in DB)
  lastUsed?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface CreateApiTokenRequest {
  name: string;
  expiresInDays?: number; // Optional expiration (default: never)
}

export interface VerifyTokenRequest {
  token: string;
}

export interface ApiTokenResponse {
  id: string;
  name: string;
  token?: string; // Only returned on creation
  tokenPreview: string; // First 10 chars for display
  lastUsed?: string;
  expiresAt?: string;
  createdAt: string;
  isActive: boolean;
}
