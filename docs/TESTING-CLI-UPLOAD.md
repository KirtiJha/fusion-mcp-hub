# Testing Guide: CLI Upload Functionality

## Overview

This guide walks you through testing the complete CLI workflow including authentication, server pull, local editing, and push (upload) functionality.

## Prerequisites

1. **Backend Running**: Ensure the main app is running
2. **CLI Built**: The fusion-mcp-cli package should be compiled
3. **Test Account**: Have a user account with at least one custom server
4. **MongoDB Running**: Database should be accessible

---

## Part 1: Setup and Preparation

### 1.1 Start the Backend Server

```bash
cd /Users/kirtijha/Downloads/isc-code-connect-mcp-hub
npm run dev
```

The server should start on `http://localhost:3000` (or your configured port).

### 1.2 Build the CLI

```bash
cd /Users/kirtijha/Downloads/fusion-mcp-cli
npm run build
```

### 1.3 Choose Your Testing Method

**Option A: Link CLI Globally (Requires sudo)**

For easier testing, link the CLI globally:

```bash
cd /Users/kirtijha/Downloads/fusion-mcp-cli
sudo npm link
```

Now you can use `fusion-mcp` from anywhere.

**Option B: Use npm run dev (Recommended - No sudo required)**

Test directly without linking:

```bash
cd /Users/kirtijha/Downloads/fusion-mcp-cli
npm run dev [command]

# Examples:
npm run dev auth login
npm run dev server list
npm run dev server pull <SERVER_ID>
```

**Option C: Use node directly**

```bash
node /Users/kirtijha/Downloads/fusion-mcp-cli/dist/index.js [command]
```

**For the rest of this guide:**

- If using Option A: Use `fusion-mcp [command]`
- If using Option B: Use `npm run dev [command]` from the CLI directory
- If using Option C: Use the full node path

---

## Part 2: Create a Test Server

### 2.1 Login to Web UI

1. Open browser: `http://localhost:3000`
2. Login with your credentials
3. Navigate to "Custom Server" page

### 2.2 Create a Test Server

**Option A: Use Web UI**

1. Click "Create New Server"
2. Fill in details:
   - **Name**: `test-upload-server`
   - **Description**: `Test server for CLI upload`
   - **Category**: Any category
3. Add a simple package.json:

```json
{
  "name": "test-upload-server",
  "version": "1.0.0",
  "description": "Test server for CLI upload",
  "main": "index.js"
}
```

4. Add simple server code (index.js):

```javascript
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server(
  {
    name: "test-upload-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler("tools/list", async () => {
  return {
    tools: [
      {
        name: "test_tool",
        description: "A test tool",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
    ],
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);
```

5. Save the server and note the **Server ID**

**Option B: Use Existing Server**

If you already have a custom server, note its ID from the web UI.

---

## Part 3: Generate API Token

### 3.1 Access Settings Page

1. Click on your user avatar (top right)
2. Click "Settings" from dropdown
3. Go to "API Tokens" tab

### 3.2 Generate Token

1. Click "Generate New Token"
2. Enter token name: `cli-test-token`
3. Optionally set expiration (or leave blank for no expiration)
4. Click "Generate"
5. **IMPORTANT**: Copy the token immediately (shown only once)

Example token format:

```
mcp_abcdef123456789abcdef123456789abcdef123456789abcdef1234567890
```

---

## Part 4: Test CLI Authentication

### 4.1 Login with API Token

```bash
fusion-mcp auth login
```

**Prompts:**

```
? API URL: http://localhost:3000
? API Token: [paste your token here]
```

**Expected Output:**

```
✓ Authenticated successfully!

   User: Your Name
   Email: your.email@example.com

💡 Tip: Run 'fusion-mcp workspace list' to see available workspaces
```

### 4.2 Verify Authentication

```bash
fusion-mcp auth status
```

**Expected Output:**

```
🔐 Authentication Status

   Logged In: Yes
   User:      Your Name
   Email:     your.email@example.com
   API URL:   http://localhost:3000
```

---

## Part 5: Test Server Pull (Download)

### 5.1 List Available Servers

```bash
fusion-mcp server list
```

**Expected Output:**

```
📋 Custom Servers

┌────────────────────────┬──────────┬─────────────────────┬──────────────────────┐
│ Name                   │ Version  │ Category            │ Updated              │
├────────────────────────┼──────────┼─────────────────────┼──────────────────────┤
│ test-upload-server     │ 1.0.0    │ Development         │ 2024-01-15, 10:30 AM │
└────────────────────────┴──────────┴─────────────────────┴──────────────────────┘

Total: 1 server
```

### 5.2 Pull Server (Download)

```bash
fusion-mcp server pull <SERVER_ID>
```

Replace `<SERVER_ID>` with your actual server ID (looks like: `67890abcdef1234567890abc`)

**Expected Output:**

```
⬇️  Pulling server: 67890abcdef1234567890abc

✓ Downloaded and extracted test-upload-server

✅ Server pulled successfully!

   Name:     test-upload-server
   Version:  v1.0.0
   Location: ./servers/test-upload-server

💡 Tip: Edit the files in ./servers/test-upload-server and run 'fusion-mcp server push 67890abcdef1234567890abc' to upload changes
```

### 5.3 Verify Downloaded Files

```bash
ls -la ./servers/test-upload-server/
```

**Expected Files:**

```
.fusion-mcp-metadata.json    # Metadata file
package.json                 # Package configuration
index.js                     # Server code
```

**Check Metadata:**

```bash
cat ./servers/test-upload-server/.fusion-mcp-metadata.json
```

**Expected Content:**

```json
{
  "serverId": "67890abcdef1234567890abc",
  "version": "1.0.0",
  "downloadedAt": "2024-01-15T10:30:00.000Z",
  "serverName": "test-upload-server"
}
```

---

## Part 6: Test Local Editing

### 6.1 Edit Package.json

```bash
cd ./servers/test-upload-server
```

Edit `package.json` - add a new field:

```json
{
  "name": "test-upload-server",
  "version": "1.0.0",
  "description": "Test server for CLI upload - UPDATED",
  "main": "index.js",
  "newField": "This was added locally"
}
```

### 6.2 Edit Server Code

Edit `index.js` - add a new tool:

```javascript
server.setRequestHandler("tools/list", async () => {
  return {
    tools: [
      {
        name: "test_tool",
        description: "A test tool",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "new_tool",
        description: "A new tool added via CLI",
        inputSchema: {
          type: "object",
          properties: {
            message: {
              type: "string",
              description: "Test message",
            },
          },
        },
      },
    ],
  };
});
```

### 6.3 Check Status

```bash
cd /Users/kirtijha/Downloads/fusion-mcp-cli  # Go back to project root
fusion-mcp server status <SERVER_ID>
```

**Expected Output:**

```
📊 Server Status

Server:         test-upload-server
Remote Version: v1.0.0
Local Version:  v1.0.0
Local Files:    2
Last Pulled:    1/15/2024, 10:30:00 AM
Last Updated:   1/15/2024, 10:30:00 AM

✅ Up to date
```

---

## Part 7: Test Server Push (Upload)

### 7.1 Push Changes

```bash
fusion-mcp server push <SERVER_ID>
```

**Expected Output:**

```
⬆️  Pushing server: 67890abcdef1234567890abc

✓ Pushed test-upload-server

✅ Server pushed successfully!

   Name:    test-upload-server
   Version: v1.0.1

💡 Tip: Run 'fusion-mcp server info 67890abcdef1234567890abc' to see the updated server details
```

### 7.2 Verify Version Increment

```bash
fusion-mcp server info <SERVER_ID>
```

**Expected Output:**

```
📦 Server Details

Name:        test-upload-server
Description: Test server for CLI upload - UPDATED
Version:     v1.0.1  ← Version incremented!
Category:    Development
Status:      active
Created:     1/15/2024, 10:00:00 AM
Updated:     1/15/2024, 10:35:00 AM  ← New update time

💡 Tip: Run 'fusion-mcp server history 67890abcdef1234567890abc' to see change history
```

### 7.3 View Change History

```bash
fusion-mcp server history <SERVER_ID>
```

**Expected Output:**

```
📜 Change History for test-upload-server

┌─────────┬──────────┬─────────────────────┬─────────────────────┐
│ Version │ Type     │ Changed By          │ Date                │
├─────────┼──────────┼─────────────────────┼─────────────────────┤
│ 1.0.0   │ upload   │ your.email@ex.com   │ 2024-01-15 10:35 AM │
│ 1.0.0   │ create   │ your.email@ex.com   │ 2024-01-15 10:00 AM │
└─────────┴──────────┴─────────────────────┴─────────────────────┘

Total: 2 versions
```

---

## Part 8: Verify in Web UI

### 8.1 Check Updated Server

1. Open browser: `http://localhost:3000/custom-server`
2. Find your `test-upload-server`
3. Click to view details
4. Verify:
   - ✅ Version shows `1.0.1`
   - ✅ Description shows "UPDATED"
   - ✅ Updated timestamp is recent
   - ✅ Code contains the new tool

### 8.2 Check Change History

1. In the server details modal, click "View History" tab
2. Verify:
   - ✅ Latest entry shows "upload" change type
   - ✅ Change description mentions version update
   - ✅ Timestamp matches push time

---

## Part 9: Test Error Scenarios

### 9.1 Test Invalid ZIP

Create a text file and try to upload:

```bash
echo "not a zip" > test.zip
# Try to manually upload via curl (see below)
```

### 9.2 Test Missing package.json

Create a zip without package.json:

```bash
mkdir test-invalid
echo "console.log('test')" > test-invalid/index.js
cd test-invalid
zip -r ../test-invalid.zip .
cd ..

# Try to upload (should fail)
```

### 9.3 Test Unauthorized Access

```bash
# Logout first
fusion-mcp auth logout

# Try to push (should fail)
fusion-mcp server push <SERVER_ID>
```

**Expected Output:**

```
❌ Not authenticated. Run 'fusion-mcp auth login' first
```

---

## Part 10: Manual API Testing with cURL

### 10.1 Test Upload Endpoint Directly

```bash
# Create a test server directory
mkdir -p test-manual-upload
cd test-manual-upload

# Create package.json
cat > package.json << 'EOF'
{
  "name": "manual-upload-test",
  "version": "1.0.0",
  "main": "index.js"
}
EOF

# Create server code
cat > index.js << 'EOF'
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server(
  { name: "manual-upload-test", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

const transport = new StdioServerTransport();
await server.connect(transport);
EOF

# Create zip
zip -r ../manual-upload.zip .
cd ..

# Upload via curl
curl -X POST \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -F "file=@manual-upload.zip" \
  http://localhost:3000/api/custom-servers/YOUR_SERVER_ID/upload
```

**Expected Success Response:**

```json
{
  "success": true,
  "data": {
    "id": "67890abcdef1234567890abc",
    "name": "manual-upload-test",
    "version": "1.0.1",
    "description": "",
    "updatedAt": "2024-01-15T10:40:00.000Z",
    "packageJson": {
      "name": "manual-upload-test",
      "version": "1.0.0",
      "main": "index.js"
    },
    "status": "active"
  },
  "message": "Server updated successfully to version 1.0.1"
}
```

**Expected Error Response (No File):**

```json
{
  "success": false,
  "error": "No file provided"
}
```

**Expected Error Response (Not ZIP):**

```json
{
  "success": false,
  "error": "File must be a ZIP archive"
}
```

**Expected Error Response (Invalid Package):**

```json
{
  "success": false,
  "error": "Invalid package: package.json not found"
}
```

---

## Part 11: Test Rollback After Upload

### 11.1 Push Multiple Changes

```bash
# Make change 1
echo "// Change 1" >> ./servers/test-upload-server/index.js
fusion-mcp server push <SERVER_ID>

# Make change 2
echo "// Change 2" >> ./servers/test-upload-server/index.js
fusion-mcp server push <SERVER_ID>

# Make change 3
echo "// Change 3" >> ./servers/test-upload-server/index.js
fusion-mcp server push <SERVER_ID>
```

### 11.2 View History

```bash
fusion-mcp server history <SERVER_ID> --limit 5
```

### 11.3 Rollback to Previous Version

```bash
fusion-mcp server rollback <SERVER_ID> 1.0.2
```

**Expected Output:**

```
🔄 Rolling back test-upload-server to version 1.0.2

✓ Rolled back to version 1.0.2

✅ Rollback successful!

💡 Tip: Run 'fusion-mcp server info 67890abcdef1234567890abc' to verify the rollback
```

---

## Part 12: Performance Testing

### 12.1 Large File Upload

Create a server with more files:

```bash
mkdir -p test-large-upload/src/handlers
cd test-large-upload

# Create multiple files
for i in {1..10}; do
  echo "export function handler$i() { return 'handler $i'; }" > src/handlers/handler$i.js
done

# Create package.json
cat > package.json << 'EOF'
{
  "name": "large-upload-test",
  "version": "1.0.0",
  "main": "index.js"
}
EOF

# Create main file
cat > index.js << 'EOF'
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
const server = new Server({ name: "large-test", version: "1.0.0" }, {});
EOF

# Zip and measure time
time zip -r ../large-upload.zip .
```

Upload and measure:

```bash
time fusion-mcp server push <SERVER_ID> --dir ./test-large-upload
```

---

## Part 13: Debugging

### 13.1 Enable Debug Logging

Check backend logs in the terminal where you ran `npm run dev`:

```
Upload endpoint logs:
- "Upload error:" for failures
- Temporary file paths
- Extraction results
- Database update results
```

### 13.2 Check MongoDB Directly

```bash
# Connect to MongoDB
mongosh

# Switch to your database
use your_database_name

# Find your server
db.customServers.findOne({ _id: ObjectId("YOUR_SERVER_ID") })

# Check change history
db.customServers.findOne(
  { _id: ObjectId("YOUR_SERVER_ID") },
  { changeHistory: 1 }
)
```

### 13.3 Check Temporary Files

If upload fails, check for leftover temp files:

```bash
# macOS
ls -la /tmp/upload-*
ls -la /tmp/extract-*

# Clean up if needed
rm -rf /tmp/upload-* /tmp/extract-*
```

---

## Part 14: Success Criteria

Your implementation is working correctly if:

- ✅ CLI authentication works with API token
- ✅ Server pull downloads and extracts files correctly
- ✅ Local metadata file is created (.fusion-mcp-metadata.json)
- ✅ Server push uploads successfully
- ✅ Version number auto-increments (1.0.0 → 1.0.1)
- ✅ Change history shows upload entries
- ✅ Updated server appears in web UI with new version
- ✅ Status command shows correct sync state
- ✅ Error handling works (invalid ZIP, missing files, etc.)
- ✅ Temporary files are cleaned up
- ✅ Rollback works after upload

---

## Troubleshooting

### Issue: "Unauthorized" Error

**Solution:**

1. Verify token is valid: `fusion-mcp auth status`
2. Check token hasn't expired in Settings page
3. Regenerate token if needed
4. Login again with new token

### Issue: "Server not found"

**Solution:**

1. Verify server ID is correct
2. Check server belongs to your account
3. List servers to find correct ID: `fusion-mcp server list`

### Issue: "File must be a ZIP archive"

**Solution:**

1. Ensure you're uploading a .zip file
2. Verify file isn't corrupted
3. Create zip with `zip -r server.zip .` command

### Issue: "Invalid package: package.json not found"

**Solution:**

1. Verify package.json exists in root of zip
2. Check package.json has required fields (name, main)
3. Ensure files are in root, not nested in folder

### Issue: Version doesn't increment

**Solution:**

1. Check backend logs for errors
2. Verify database connection
3. Check MongoDB for changeHistory field

### Issue: Files not extracted locally

**Solution:**

1. Check disk space
2. Verify write permissions in ./servers directory
3. Try different output directory: `--output ~/test-servers`

---

## Next Steps

After successful testing:

1. ✅ Test with real custom servers
2. ✅ Test with multiple users
3. ✅ Test workspace isolation
4. ✅ Deploy to staging environment
5. ✅ Performance test with larger files
6. ✅ Document for end users
7. ✅ Create video tutorial
8. ✅ Add to CI/CD pipeline

---

**Testing Date**: October 17, 2025  
**Status**: Ready for Testing  
**Priority**: HIGH
