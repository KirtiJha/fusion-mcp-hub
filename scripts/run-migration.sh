#!/bin/bash

# Server Migration Helper Script
# This script helps you migrate servers from IBM MongoDB to GitHub MongoDB

echo "=========================================="
echo "🚀 MCP Data Migration Tool"
echo "=========================================="
echo ""

# IBM MongoDB URI (from isc-code-connect-mcp-hub)
SOURCE_URI="mongodb://ibm_cloud_a0da7125_2750_4b62_a470_81f2cf56bec4:6d021d3c6e7dc9269c69e93a231bac31fe11173fa10f272db28603001f23f003@878ed2c6-f55c-47d5-9f67-05d25e652ee5-0.c9v3nfod0e3fgcbd1oug.databases.appdomain.cloud:31031/isc_codeconnect_mcp_hub?authSource=admin&replicaSet=replset&tls=true&tlsCAFile=../isc-code-connect-mcp-hub/cert/a607ea3c-cbd8-4fc4-be71-43f01948bbeb.pem"

# GitHub MongoDB URI (already configured)
TARGET_URI="mongodb+srv://powerju2012_db_user:8Z8mYE7RVtJEdihL@fusion-mcp-hub.yjnsqwn.mongodb.net/?retryWrites=true&w=majority&appName=fusion-mcp-hub"

echo "Source (IBM):  isc_codeconnect_mcp_hub (IBM Cloud Database)"
echo "Target (GitHub): fusion-mcp-hub.yjnsqwn.mongodb.net"
echo ""
echo "This script will:"
echo "  1. Connect to both databases"
echo "  2. Copy all documents from mcp_servers collection"
echo "  3. Copy all documents from workflow_templates collection"
echo "  4. Skip duplicates (safe to run multiple times)"
echo ""
read -p "Press Enter to continue or Ctrl+C to cancel..."

echo ""
echo "🔄 Starting migration..."
echo ""

# Export environment variable and run the migration script
export SOURCE_MONGODB_URI="$SOURCE_URI"
export TARGET_MONGODB_URI="$TARGET_URI"

# Run with tsx
npx tsx scripts/migrate-servers.ts

echo ""
echo "=========================================="
echo "✅ Migration script completed"
echo "=========================================="
