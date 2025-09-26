import { MongoClient, Db } from "mongodb";

const uri: string | undefined = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "mcp_hub";

// IBM Cloud MongoDB certificate
const ibmCloudCert = `-----BEGIN CERTIFICATE-----
MIIDDzCCAfegAwIBAgIJANEH58y2/kzHMA0GCSqGSIb3DQEBCwUAMB4xHDAaBgNV
BAMME0lCTSBDbG91ZCBEYXRhYmFzZXMwHhcNMTgwNjI1MTQyOTAwWhcNMjgwNjIy
MTQyOTAwWjAeMRwwGgYDVQQDDBNJQk0gQ2xvdWQgRGF0YWJhc2VzMIIBIjANBgkq
hkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA8lpaQGzcFdGqeMlmqjffMPpIQhqpd8qJ
Pr3bIkrXJbTcJJ9uIckSUcCjw4Z/rSg8nnT13SCcOl+1to+7kdMiU8qOWKiceYZ5
y+yZYfCkGaiZVfazQBm45zBtFWv+AB/8hfCTdNF7VY4spaA3oBE2aS7OANNSRZSK
pwy24IUgUcILJW+mcvW80Vx+GXRfD9Ytt6PRJgBhYuUBpgzvngmCMGBn+l2KNiSf
weovYDCD6Vngl2+6W9QFAFtWXWgF3iDQD5nl/n4mripMSX6UG/n6657u7TDdgkvA
1eKI2FLzYKpoKBe5rcnrM7nHgNc/nCdEs5JecHb1dHv1QfPm6pzIxwIDAQABo1Aw
TjAdBgNVHQ4EFgQUK3+XZo1wyKs+DEoYXbHruwSpXjgwHwYDVR0jBBgwFoAUK3+X
Zo1wyKs+DEoYXbHruwSpXjgwDAYDVR0TBAUwAwEB/zANBgkqhkiG9w0BAQsFAAOC
AQEAJf5dvlzUpqaix26qJEuqFG0IP57QQI5TCRJ6Xt/supRHo63eDvKw8zR7tlWQ
lV5P0N2xwuSl9ZqAJt7/k/3ZeB+nYwPoyO3KvKvATunRvlPBn4FWVXeaPsG+7fhS
qsejmkyonYw77HRzGOzJH4Zg8UN6mfpbaWSsyaExvqknCp9SoTQP3D67AzWqb1zY
doqqgGIZ2nxCkp5/FXxF/TMb55vteTQwfgBy60jVVkbF7eVOWCv0KaNHPF5hrqbN
i+3XjJ7/peF3xMvTMoy35DcT3E2ZeSVjouZs15O90kI3k2daS2OHJABW0vSj4nLz
+PQzp/B9cQmOO8dCe049Q3oaUA==
-----END CERTIFICATE-----`;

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

// MongoDB client options with certificate
const clientOptions = {
  tls: true,
  tlsCAFile: undefined, // We'll use ca option instead
  ca: [ibmCloudCert],
};

if (process.env.NODE_ENV === "development") {
  if (!globalWithMongo._mongoClientPromise) {
    client = new MongoClient(uri, clientOptions);
    globalWithMongo._mongoClientPromise = client.connect();
  }
  clientPromise = globalWithMongo._mongoClientPromise;
} else {
  client = new MongoClient(uri, clientOptions);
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
