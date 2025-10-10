/**
 * Database Migration Script
 * Adds userId index to custom_servers collection for efficient user-based filtering
 *
 * Run this script once to add the index:
 * node scripts/add-userid-index.js
 */

import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error("MONGODB_URI not found in environment variables");
  process.exit(1);
}

async function addUserIdIndex() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db();
    const collection = db.collection("custom_servers");

    // Check if index already exists
    const indexes = await collection.indexes();
    const userIdIndexExists = indexes.some(
      (index) => index.name === "userId_1"
    );

    if (userIdIndexExists) {
      console.log("✓ userId index already exists");
    } else {
      // Create index on userId field
      await collection.createIndex({ userId: 1 }, { name: "userId_1" });
      console.log("✓ Created userId index");
    }

    // Also create a compound index for userId + createdAt for better sorting
    const compoundIndexExists = indexes.some(
      (index) => index.name === "userId_1_createdAt_-1"
    );

    if (compoundIndexExists) {
      console.log("✓ Compound index (userId + createdAt) already exists");
    } else {
      await collection.createIndex(
        { userId: 1, createdAt: -1 },
        { name: "userId_1_createdAt_-1" }
      );
      console.log("✓ Created compound index (userId + createdAt)");
    }

    // Display all indexes
    console.log("\nAll indexes on custom_servers collection:");
    const allIndexes = await collection.indexes();
    allIndexes.forEach((index) => {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}`);
    });

    // Count documents with and without userId
    const totalCount = await collection.countDocuments();
    const withUserId = await collection.countDocuments({
      userId: { $exists: true },
    });
    const withoutUserId = totalCount - withUserId;

    console.log(`\nDocument counts:`);
    console.log(`  Total: ${totalCount}`);
    console.log(`  With userId: ${withUserId}`);
    console.log(`  Without userId: ${withoutUserId}`);

    if (withoutUserId > 0) {
      console.log(
        `\n⚠️  Warning: ${withoutUserId} documents don't have userId field.`
      );
      console.log(
        "   These were created before the user authentication update."
      );
      console.log(
        "   You may want to assign them to users or delete them manually."
      );
    }
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  } finally {
    await client.close();
    console.log("\nDisconnected from MongoDB");
  }
}

addUserIdIndex();
