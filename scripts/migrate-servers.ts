/**
 * One-time migration script to copy servers and workflow templates from IBM MongoDB to GitHub MongoDB
 * 
 * Usage:
 * 1. Set SOURCE_MONGODB_URI and TARGET_MONGODB_URI environment variables
 * 2. Run: npx tsx scripts/migrate-servers.ts
 */

import { MongoClient } from 'mongodb';

// Source: IBM MongoDB
const SOURCE_URI = process.env.SOURCE_MONGODB_URI || '';
const SOURCE_DB = 'isc_codeconnect_mcp_hub'; // IBM database name

// Target: GitHub MongoDB  
const TARGET_URI = process.env.TARGET_MONGODB_URI || 'mongodb+srv://powerju2012_db_user:8Z8mYE7RVtJEdihL@fusion-mcp-hub.yjnsqwn.mongodb.net/?retryWrites=true&w=majority&appName=fusion-mcp-hub';
const TARGET_DB = 'fusion-mcp-hub'; // GitHub database name

interface Server {
  _id?: any;
  id: string;
  name: string;
  description: string;
  category: string;
  tools: any[];
  [key: string]: any;
}

interface WorkflowTemplate {
  _id?: any;
  id: string;
  name: string;
  [key: string]: any;
}

async function migrateCollection(
  sourceClient: MongoClient,
  targetClient: MongoClient,
  collectionName: string,
  idField: string = 'id'
) {
  const sourceDb = sourceClient.db(SOURCE_DB);
  const targetDb = targetClient.db(TARGET_DB);
  
  const sourceCollection = sourceDb.collection(collectionName);
  const targetCollection = targetDb.collection(collectionName);

  // Fetch all documents from source
  console.log(`📥 Fetching documents from ${collectionName}...`);
  const documents = await sourceCollection.find({}).toArray();
  console.log(`   Found ${documents.length} documents in source\n`);

  if (documents.length === 0) {
    console.log(`⚠️  No documents found in source ${collectionName}. Skipping.\n`);
    return { inserted: 0, skipped: 0, errors: 0 };
  }

  // Check if target already has documents
  const existingCount = await targetCollection.countDocuments();
  console.log(`📊 Current documents in target ${collectionName}: ${existingCount}\n`);

  // Migrate documents
  let inserted = 0;
  let skipped = 0;
  let errors = 0;

  console.log(`🔄 Migrating ${collectionName}...\n`);
  
  for (const doc of documents) {
    try {
      // Check if document already exists in target (by id field)
      const existing = await targetCollection.findOne({ [idField]: doc[idField] });
      
      if (existing) {
        console.log(`   ⏭️  Skipping: ${doc.name || doc[idField]} (already exists)`);
        skipped++;
        continue;
      }

      // Remove MongoDB _id to let target database generate new one
      const { _id, ...docWithoutId } = doc;

      // Insert into target
      await targetCollection.insertOne(docWithoutId as any);
      console.log(`   ✅ Migrated: ${doc.name || doc[idField]}`);
      inserted++;

    } catch (error) {
      console.error(`   ❌ Error migrating ${doc.name || doc[idField]}:`, error);
      errors++;
    }
  }

  // Summary for this collection
  console.log('\n' + '='.repeat(60));
  console.log(`📊 Migration Summary for ${collectionName}:`);
  console.log('='.repeat(60));
  console.log(`   Total documents in source:   ${documents.length}`);
  console.log(`   Successfully inserted:       ${inserted}`);
  console.log(`   Skipped (duplicates):        ${skipped}`);
  console.log(`   Errors:                      ${errors}`);
  console.log('='.repeat(60) + '\n');

  return { inserted, skipped, errors };
}

async function migrateServers() {
  let sourceClient: MongoClient | null = null;
  let targetClient: MongoClient | null = null;

  try {
    console.log('🚀 Starting migration...\n');

    // Validate environment variables
    if (!SOURCE_URI) {
      throw new Error('SOURCE_MONGODB_URI environment variable is required');
    }

    // Connect to source (IBM) MongoDB
    console.log('📡 Connecting to source MongoDB (IBM)...');
    sourceClient = new MongoClient(SOURCE_URI);
    await sourceClient.connect();
    console.log('✅ Connected to source MongoDB\n');

    // Connect to target (GitHub) MongoDB
    console.log('📡 Connecting to target MongoDB (GitHub)...');
    targetClient = new MongoClient(TARGET_URI);
    await targetClient.connect();
    console.log('✅ Connected to target MongoDB\n');

    // Migrate mcp_servers collection
    console.log('=' .repeat(60));
    console.log('📦 Migrating mcp_servers collection');
    console.log('='.repeat(60) + '\n');
    const serversResult = await migrateCollection(sourceClient, targetClient, 'mcp_servers', 'id');

    // Migrate workflow_templates collection
    console.log('=' .repeat(60));
    console.log('📦 Migrating workflow_templates collection');
    console.log('='.repeat(60) + '\n');
    const templatesResult = await migrateCollection(sourceClient, targetClient, 'workflow_templates', 'id');

    // Overall Summary
    console.log('\n' + '='.repeat(60));
    console.log('🎯 OVERALL MIGRATION SUMMARY');
    console.log('='.repeat(60));
    console.log('\nMCP Servers:');
    console.log(`   Successfully inserted:       ${serversResult.inserted}`);
    console.log(`   Skipped (duplicates):        ${serversResult.skipped}`);
    console.log(`   Errors:                      ${serversResult.errors}`);
    console.log('\nWorkflow Templates:');
    console.log(`   Successfully inserted:       ${templatesResult.inserted}`);
    console.log(`   Skipped (duplicates):        ${templatesResult.skipped}`);
    console.log(`   Errors:                      ${templatesResult.errors}`);
    console.log('\nTotal:');
    console.log(`   Successfully inserted:       ${serversResult.inserted + templatesResult.inserted}`);
    console.log(`   Skipped (duplicates):        ${serversResult.skipped + templatesResult.skipped}`);
    console.log(`   Errors:                      ${serversResult.errors + templatesResult.errors}`);
    console.log('='.repeat(60));

    const totalInserted = serversResult.inserted + templatesResult.inserted;
    const totalErrors = serversResult.errors + templatesResult.errors;

    if (totalInserted > 0) {
      console.log('\n✨ Migration completed successfully!');
      console.log('   You can now verify documents in your GitHub MongoDB.');
    } else if (totalInserted === 0 && totalErrors === 0) {
      console.log('\n✨ All documents already exist in target. No migration needed.');
    } else {
      console.log('\n⚠️  Migration completed with some issues. Check errors above.');
    }

  } catch (error) {
    console.error('\n❌ Migration failed:');
    console.error(error);
    process.exit(1);
  } finally {
    // Close connections
    if (sourceClient) {
      await sourceClient.close();
      console.log('🔌 Closed source database connection');
    }
    if (targetClient) {
      await targetClient.close();
      console.log('🔌 Closed target database connection');
    }
  }
}

// Run migration
if (require.main === module) {
  migrateServers()
    .then(() => {
      console.log('\n✅ Script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Script failed:', error);
      process.exit(1);
    });
}

export { migrateServers };
