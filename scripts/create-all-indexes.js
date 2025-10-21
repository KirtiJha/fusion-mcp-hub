/**
 * Create MongoDB indexes for optimal query performance
 * Run: node scripts/create-all-indexes.js
 */

const { MongoClient } = require("mongodb");
require("dotenv").config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || "fusion-mcp-hub";

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI not found in environment variables");
  process.exit(1);
}

async function createIndexes() {
  const client = new MongoClient(MONGODB_URI);

  try {
    console.log("🔌 Connecting to MongoDB...");
    await client.connect();
    console.log("✅ Connected successfully");

    const db = client.db(MONGODB_DB);

    // MCP Servers Collection
    console.log("\n📦 Creating indexes for 'mcpservers' collection...");
    const serversCollection = db.collection("mcpservers");
    await serversCollection.createIndexes([
      { key: { id: 1 }, unique: true },
      { key: { status: 1 } },
      { key: { category: 1 } },
      { key: { language: 1 } },
      { key: { downloadCount: -1 } },
      { key: { ratingAvg: -1 } },
      { key: { viewCount: -1 } },
      { key: { submittedAt: -1 } },
      { key: { name: 1 } },
      { key: { tags: 1 } },
      // Compound indexes for common queries
      { key: { status: 1, downloadCount: -1 } },
      { key: { status: 1, ratingAvg: -1 } },
      { key: { status: 1, category: 1 } },
    ]);
    console.log("✅ MCP Servers indexes created");

    // Users Collection
    console.log("\n👥 Creating indexes for 'users' collection...");
    const usersCollection = db.collection("users");
    await usersCollection.createIndexes([
      { key: { email: 1 }, unique: true },
      { key: { userId: 1 }, unique: true, sparse: true },
      { key: { username: 1 }, sparse: true },
      { key: { role: 1 } },
      { key: { createdAt: -1 } },
    ]);
    console.log("✅ Users indexes created");

    // Workspaces Collection
    console.log("\n🏢 Creating indexes for 'workspaces' collection...");
    const workspacesCollection = db.collection("workspaces");
    await workspacesCollection.createIndexes([
      { key: { id: 1 }, unique: true },
      { key: { ownerId: 1 } },
      { key: { ownerEmail: 1 } },
      { key: { isPersonal: 1 } },
      { key: { createdAt: -1 } },
      { key: { memberCount: -1 } },
      { key: { name: "text", description: "text" } },
    ]);
    console.log("✅ Workspaces indexes created");

    // Workspace Members Collection
    console.log("\n👨‍💼 Creating indexes for 'workspace_members' collection...");
    const membersCollection = db.collection("workspace_members");
    await membersCollection.createIndexes([
      { key: { id: 1 }, unique: true },
      { key: { workspaceId: 1 } },
      { key: { userId: 1 } },
      { key: { userEmail: 1 } },
      { key: { role: 1 } },
      { key: { joinedAt: -1 } },
      // Compound indexes for common queries
      { key: { workspaceId: 1, userId: 1 } },
      { key: { workspaceId: 1, userEmail: 1 } },
      { key: { workspaceId: 1, role: 1 } },
    ]);
    console.log("✅ Workspace Members indexes created");

    // Custom Servers Collection
    console.log("\n🛠️  Creating indexes for 'custom_servers' collection...");
    const customServersCollection = db.collection("custom_servers");
    await customServersCollection.createIndexes([
      { key: { id: 1 }, unique: true },
      { key: { createdBy: 1 } },
      { key: { workspaceId: 1 } },
      { key: { isPublic: 1 } },
      { key: { createdAt: -1 } },
      { key: { name: "text", description: "text" } },
      // Compound indexes
      { key: { workspaceId: 1, createdAt: -1 } },
      { key: { createdBy: 1, createdAt: -1 } },
    ]);
    console.log("✅ Custom Servers indexes created");

    // Feedback Collection
    console.log("\n💬 Creating indexes for 'feedback' collection...");
    const feedbackCollection = db.collection("feedback");
    await feedbackCollection.createIndexes([
      { key: { userId: 1 } },
      { key: { userEmail: 1 } },
      { key: { type: 1 } },
      { key: { status: 1 } },
      { key: { priority: 1 } },
      { key: { createdAt: -1 } },
      // Compound indexes
      { key: { status: 1, priority: 1 } },
      { key: { type: 1, createdAt: -1 } },
    ]);
    console.log("✅ Feedback indexes created");

    // Workspace Activities Collection
    console.log("\n📊 Creating indexes for 'workspace_activities' collection...");
    const activitiesCollection = db.collection("workspace_activities");
    await activitiesCollection.createIndexes([
      { key: { workspaceId: 1 } },
      { key: { userId: 1 } },
      { key: { type: 1 } },
      { key: { createdAt: -1 } },
      // Compound index for most common query
      { key: { workspaceId: 1, createdAt: -1 } },
    ]);
    console.log("✅ Workspace Activities indexes created");

    // API Tokens Collection
    console.log("\n🔑 Creating indexes for 'api_tokens' collection...");
    const tokensCollection = db.collection("api_tokens");
    await tokensCollection.createIndexes([
      { key: { token: 1 }, unique: true },
      { key: { userId: 1 } },
      { key: { expiresAt: 1 } },
      { key: { createdAt: -1 } },
    ]);
    console.log("✅ API Tokens indexes created");

    // Composition Profiles Collection
    console.log("\n⚙️  Creating indexes for 'composition_profiles' collection...");
    const profilesCollection = db.collection("composition_profiles");
    await profilesCollection.createIndexes([
      { key: { id: 1 }, unique: true },
      { key: { userId: 1 } },
      { key: { workspaceId: 1 } },
      { key: { createdAt: -1 } },
      // Compound indexes
      { key: { userId: 1, createdAt: -1 } },
      { key: { workspaceId: 1, createdAt: -1 } },
    ]);
    console.log("✅ Composition Profiles indexes created");

    console.log("\n🎉 All indexes created successfully!");
    console.log("\n📊 Index Summary:");
    
    // Get index information for all collections
    const collections = [
      "mcpservers",
      "users",
      "workspaces",
      "workspace_members",
      "custom_servers",
      "feedback",
      "workspace_activities",
      "api_tokens",
      "composition_profiles"
    ];

    for (const collName of collections) {
      const indexes = await db.collection(collName).indexes();
      console.log(`  - ${collName}: ${indexes.length} indexes`);
    }

  } catch (error) {
    console.error("❌ Error creating indexes:", error);
    process.exit(1);
  } finally {
    await client.close();
    console.log("\n✅ Connection closed");
  }
}

createIndexes().catch(console.error);
