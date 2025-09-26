import { MongoClient, Db } from "mongodb";

const uri: string | undefined = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "mcp_hub";

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

declare global {
  interface Global {
    _mongoClientPromise?: Promise<MongoClient>;
  }
}

const globalWithMongo = global as unknown as Global;

if (!uri) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

if (process.env.NODE_ENV === "development") {
  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export default async function connectDB(): Promise<Db> {
  const client = await clientPromise;
  return client.db(dbName);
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

// Only export client in server-side context
export { client, clientPromise };
