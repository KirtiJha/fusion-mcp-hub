#!/usr/bin/env node

/**
 * Migration script to add userId index to project_profiles collection
 *
 * This script:
 * 1. Creates an index on userId for efficient filtering
 * 2. Creates a compound index on userId and createdAt for sorted queries
 *
 * Run with: node scripts/add-userid-index-profiles.js
 */

import { MongoClient } from "mongodb";

async function addUserIdIndexes() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("❌ Error: MONGODB_URI environment variable is not set");
    process.exit(1);
  }

  const client = new MongoClient(uri);

  try {
    console.log("🔌 Connecting to MongoDB...");
    await client.connect();

    const db = client.db(process.env.MONGODB_DB || "mcp_hub");
    const collection = db.collection("project_profiles");

    console.log("📊 Creating indexes...");

    // Create index on userId
    await collection.createIndex(
      { userId: 1 },
      {
        name: "userId_1",
        background: true,
      }
    );
    console.log("✅ Created index: userId_1");

    // Create compound index on userId and createdAt
    await collection.createIndex(
      { userId: 1, createdAt: -1 },
      {
        name: "userId_1_createdAt_-1",
        background: true,
      }
    );
    console.log("✅ Created compound index: userId_1_createdAt_-1");

    // Get collection stats
    const stats = await collection.stats();
    console.log(`\n📈 Collection stats:`);
    console.log(`   Documents: ${stats.count}`);
    console.log(`   Size: ${(stats.size / 1024).toFixed(2)} KB`);
    console.log(`   Indexes: ${stats.nindexes}`);

    // List all indexes
    const indexes = await collection.indexes();
    console.log("\n📑 All indexes:");
    indexes.forEach((index) => {
      console.log(`   - ${index.name}: ${JSON.stringify(index.key)}`);
    });

    console.log("\n✨ Migration completed successfully!");
  } catch (error) {
    console.error("❌ Error during migration:", error);
    process.exit(1);
  } finally {
    await client.close();
    console.log("🔌 Disconnected from MongoDB");
  }
}

// Run the migration
addUserIdIndexes();
