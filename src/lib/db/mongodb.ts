import { MongoClient, Db } from "mongodb";
import { config } from "dotenv";

// Load environment variables
config();

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "mcp_hub";

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (!uri) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

if (process.env.NODE_ENV === "development") {
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export async function getDatabase(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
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

export { clientPromise };
