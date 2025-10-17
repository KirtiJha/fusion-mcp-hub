import { MongoClient, Db } from "mongodb";

// Declare the global type at the top level
declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

// This ensures this code only runs on the server side
let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (typeof window === "undefined") {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("Please define the MONGODB_URI environment variable");
  }

  if (process.env.NODE_ENV === "development") {
    // In development mode we use a global variable so that the value
    // is preserved across module reloads caused by HMR (Hot Module Replacement).
    if (!global._mongoClientPromise) {
      client = new MongoClient(uri);
      global._mongoClientPromise = client.connect();
    }
    clientPromise = global._mongoClientPromise;
  } else {
    // In production mode, it's best to not use a global variable.
    client = new MongoClient(uri);
    clientPromise = client.connect();
  }
}

export default async function connectDB(): Promise<Db> {
  if (typeof window !== "undefined") {
    throw new Error(
      "MongoDB connection should not be called on the client side"
    );
  }

  try {
    const client = await clientPromise;
    return client.db(process.env.MONGODB_DB);
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw error;
  }
}

export async function getDatabase(): Promise<Db> {
  return connectDB();
}

export async function getServersCollection() {
  const db = await getDatabase();
  return db.collection("mcp_servers");
}

export async function getSubmissionsCollection() {
  const db = await getDatabase();
  return db.collection("server_submissions");
}

export async function getRatingsCollection() {
  const db = await getDatabase();
  return db.collection("server_ratings");
}

export async function getCustomServersCollection() {
  const db = await getDatabase();
  return db.collection("custom_mcp_servers");
}

export async function getAnalyticsCollection() {
  const db = await getDatabase();
  return db.collection("server_analytics");
}

export async function getCategoriesCollection() {
  const db = await getDatabase();
  return db.collection("server_categories");
}

export async function getProjectProfilesCollection() {
  const db = await getDatabase();
  return db.collection("project_profiles");
}

export async function getWorkflowTemplatesCollection() {
  const db = await getDatabase();
  return db.collection("workflow_templates");
}

export async function getUsersCollection() {
  const db = await getDatabase();
  return db.collection("users");
}

export async function getWorkspacesCollection() {
  const db = await getDatabase();
  return db.collection("workspaces");
}

export async function getWorkspaceMembersCollection() {
  const db = await getDatabase();
  return db.collection("workspace_members");
}

export async function getWorkspaceInvitationsCollection() {
  const db = await getDatabase();
  return db.collection("workspace_invitations");
}

export async function getWorkspaceActivitiesCollection() {
  const db = await getDatabase();
  return db.collection("workspace_activities");
}

export async function getWorkspaceCommentsCollection() {
  const db = await getDatabase();
  return db.collection("workspace_comments");
}

export async function getCollaborationSessionsCollection() {
  const db = await getDatabase();
  return db.collection("collaboration_sessions");
}

export async function getWorkspaceChangesCollection() {
  const db = await getDatabase();
  return db.collection("workspace_changes");
}

// Only export client in server-side context
export { client };
