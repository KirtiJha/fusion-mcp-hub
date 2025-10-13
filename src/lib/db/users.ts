import { getDatabase } from "./mongodb";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import crypto from "crypto";

export interface User {
  _id?: string;
  name?: string;
  email: string;
  emailVerified?: Date;
  image?: string;
  password?: string; // Only for credentials provider
  role: "admin" | "user";
  provider: "credentials" | "github" | "ibmw3id" | "google";
  githubLogin?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  // Security features
  isActive: boolean;
  failedLoginAttempts: number;
  accountLockedUntil?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string;
}

export async function getUsersCollection() {
  const db = await getDatabase();
  return db.collection<User>("users");
}

export async function createUser(
  userData: Omit<User, "_id" | "createdAt" | "updatedAt">
) {
  const users = await getUsersCollection();

  // Check if user already exists
  const existingUser = await users.findOne({ email: userData.email });
  if (existingUser) {
    throw new Error("User already exists");
  }

  // Hash password if provided
  let hashedPassword: string | undefined;
  if (userData.password) {
    hashedPassword = await bcrypt.hash(userData.password, 12);
  }

  const user: Omit<User, "_id"> = {
    ...userData,
    password: hashedPassword,
    createdAt: new Date(),
    updatedAt: new Date(),
    isActive: true, // All users are active immediately
    failedLoginAttempts: 0,
  };

  const result = await users.insertOne(user as User);
  return { ...user, _id: result.insertedId.toString() };
}

export async function getUserByEmail(email: string) {
  const users = await getUsersCollection();
  return users.findOne({ email });
}

export async function getUserById(id: string) {
  const users = await getUsersCollection();
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return users.findOne({ _id: new ObjectId(id) } as any);
  } catch {
    return null;
  }
}

export async function updateUser(email: string, updates: Partial<User>) {
  const users = await getUsersCollection();

  const updateData = {
    ...updates,
    updatedAt: new Date(),
  };

  await users.updateOne({ email }, { $set: updateData });

  return getUserByEmail(email);
}

export async function updateUserLastLogin(email: string) {
  const users = await getUsersCollection();
  await users.updateOne(
    { email },
    {
      $set: {
        lastLogin: new Date(),
        updatedAt: new Date(),
      },
    }
  );
}

export async function verifyPassword(
  email: string,
  password: string
): Promise<boolean> {
  const user = await getUserByEmail(email);
  if (!user || !user.password) {
    return false;
  }

  // Check if account is locked
  if (user.accountLockedUntil && user.accountLockedUntil > new Date()) {
    throw new Error(
      `Account is locked until ${user.accountLockedUntil.toLocaleString()}`
    );
  }

  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    // Increment failed login attempts
    await incrementFailedLoginAttempts(email);
    return false;
  }

  // Reset failed login attempts on successful login
  await resetFailedLoginAttempts(email);
  return true;
}

export async function incrementFailedLoginAttempts(email: string) {
  const users = await getUsersCollection();
  const user = await getUserByEmail(email);

  if (!user) return;

  const newAttempts = (user.failedLoginAttempts || 0) + 1;
  const updates: Partial<User> = {
    failedLoginAttempts: newAttempts,
    updatedAt: new Date(),
  };

  // Lock account after 5 failed attempts for 15 minutes
  if (newAttempts >= 5) {
    const lockUntil = new Date();
    lockUntil.setMinutes(lockUntil.getMinutes() + 15);
    updates.accountLockedUntil = lockUntil;
  }

  await users.updateOne({ email }, { $set: updates });
}

export async function resetFailedLoginAttempts(email: string) {
  const users = await getUsersCollection();
  await users.updateOne(
    { email },
    {
      $set: {
        failedLoginAttempts: 0,
        accountLockedUntil: undefined,
        updatedAt: new Date(),
      },
    }
  );
}

export async function generatePasswordResetToken(
  email: string
): Promise<string> {
  const users = await getUsersCollection();
  const user = await getUserByEmail(email);

  if (!user) {
    throw new Error("User not found");
  }

  // Generate a secure random token
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date();
  expires.setHours(expires.getHours() + 1); // Token valid for 1 hour

  await users.updateOne(
    { email },
    {
      $set: {
        passwordResetToken: token,
        passwordResetExpires: expires,
        updatedAt: new Date(),
      },
    }
  );

  return token;
}

export async function resetPassword(
  token: string,
  newPassword: string
): Promise<boolean> {
  const users = await getUsersCollection();
  const user = await users.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  });

  if (!user) {
    return false;
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await users.updateOne(
    { email: user.email },
    {
      $set: {
        password: hashedPassword,
        passwordResetToken: undefined,
        passwordResetExpires: undefined,
        failedLoginAttempts: 0,
        accountLockedUntil: undefined,
        updatedAt: new Date(),
      },
    }
  );

  return true;
}

export async function generateEmailVerificationToken(
  email: string
): Promise<string> {
  const users = await getUsersCollection();
  const user = await getUserByEmail(email);

  if (!user) {
    throw new Error("User not found");
  }

  // Generate a secure random token
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date();
  expires.setHours(expires.getHours() + 24); // Token valid for 24 hours

  await users.updateOne(
    { email },
    {
      $set: {
        emailVerificationToken: token,
        emailVerificationExpires: expires,
        updatedAt: new Date(),
      },
    }
  );

  return token;
}

export async function verifyEmail(token: string): Promise<boolean> {
  const users = await getUsersCollection();
  const user = await users.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: new Date() },
  });

  if (!user) {
    return false;
  }

  await users.updateOne(
    { email: user.email },
    {
      $set: {
        isActive: true,
        emailVerified: new Date(),
        emailVerificationToken: undefined,
        emailVerificationExpires: undefined,
        updatedAt: new Date(),
      },
    }
  );

  return true;
}

export async function updateUserRole(email: string, role: "admin" | "user") {
  return updateUser(email, { role });
}

export async function getAllUsers() {
  const users = await getUsersCollection();
  return users.find({}).project({ password: 0 }).toArray();
}

export async function deleteUser(email: string) {
  const users = await getUsersCollection();
  return users.deleteOne({ email });
}
