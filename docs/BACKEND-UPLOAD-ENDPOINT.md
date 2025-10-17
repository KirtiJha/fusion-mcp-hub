# Backend Upload Endpoint Implementation Guide

## Overview

To complete the CLI push functionality, we need to implement a backend endpoint that accepts file uploads from the CLI and updates the custom server.

## Required Endpoint

### `POST /api/custom-servers/:id/upload`

**Purpose**: Accept ZIP file uploads from CLI, validate, and update the server

## Implementation Steps

### 1. Install Dependencies

```bash
npm install multer      # File upload middleware for Express/Next.js
npm install @types/multer -D
```

### 2. Create Upload Route

**File**: `src/app/api/custom-servers/[id]/upload/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { verifyApiToken } from "@/lib/auth/token-utils";
import AdmZip from "adm-zip";
import { ObjectId } from "mongodb";
import fs from "fs";
import path from "path";
import os from "os";

export const runtime = "nodejs";
export const preferredRegion = "auto";

// Configure file size limits
export const config = {
  api: {
    bodyParser: false, // Disable default body parser
  },
};

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 1. Verify authentication
    const auth = await verifyApiToken(request);
    if (!auth.authenticated || !auth.userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const serverId = params.id;

    // 2. Parse multipart form data
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided" },
        { status: 400 }
      );
    }

    // 3. Validate file type
    if (!file.name.endsWith(".zip")) {
      return NextResponse.json(
        { success: false, error: "File must be a ZIP archive" },
        { status: 400 }
      );
    }

    // 4. Save file temporarily
    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, `upload-${Date.now()}.zip`);
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(tempFilePath, buffer);

    // 5. Extract and validate ZIP contents
    const extractDir = path.join(tempDir, `extract-${Date.now()}`);
    fs.mkdirSync(extractDir, { recursive: true });

    const zip = new AdmZip(tempFilePath);
    zip.extractAllTo(extractDir, true);

    // 6. Validate required files
    const packageJsonPath = path.join(extractDir, "package.json");
    if (!fs.existsSync(packageJsonPath)) {
      // Cleanup
      fs.rmSync(extractDir, { recursive: true, force: true });
      fs.unlinkSync(tempFilePath);

      return NextResponse.json(
        { success: false, error: "Invalid package: package.json not found" },
        { status: 400 }
      );
    }

    // 7. Read and validate package.json
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));

    if (!packageJson.name || !packageJson.main) {
      // Cleanup
      fs.rmSync(extractDir, { recursive: true, force: true });
      fs.unlinkSync(tempFilePath);

      return NextResponse.json(
        {
          success: false,
          error: "Invalid package.json: missing name or main field",
        },
        { status: 400 }
      );
    }

    // 8. Read entry file content
    const entryFilePath = path.join(extractDir, packageJson.main);
    if (!fs.existsSync(entryFilePath)) {
      // Cleanup
      fs.rmSync(extractDir, { recursive: true, force: true });
      fs.unlinkSync(tempFilePath);

      return NextResponse.json(
        { success: false, error: `Entry file not found: ${packageJson.main}` },
        { status: 400 }
      );
    }

    const serverCode = fs.readFileSync(entryFilePath, "utf-8");

    // 9. Connect to database
    const { db } = await connectToDatabase();

    // 10. Get existing server
    const existingServer = await db
      .collection("customServers")
      .findOne({ _id: new ObjectId(serverId), userId: auth.userId });

    if (!existingServer) {
      // Cleanup
      fs.rmSync(extractDir, { recursive: true, force: true });
      fs.unlinkSync(tempFilePath);

      return NextResponse.json(
        { success: false, error: "Server not found" },
        { status: 404 }
      );
    }

    // 11. Increment version
    const currentVersion = existingServer.version || "1.0.0";
    const [major, minor, patch] = currentVersion.split(".").map(Number);
    const newVersion = `${major}.${minor}.${patch + 1}`;

    // 12. Prepare update data
    const updateData = {
      name: packageJson.name,
      version: newVersion,
      description: packageJson.description || existingServer.description,
      code: serverCode,
      packageJson: packageJson,
      updatedAt: new Date(),
    };

    // 13. Create version history entry
    const versionEntry = {
      version: existingServer.version,
      packageJson: existingServer.packageJson,
      code: existingServer.code,
      timestamp: existingServer.updatedAt || new Date(),
      changeType: "update",
      changedBy: auth.userEmail || "unknown",
    };

    // 14. Update server in database
    const result = await db.collection("customServers").updateOne(
      { _id: new ObjectId(serverId) },
      {
        $set: updateData,
        $push: {
          changeHistory: {
            $each: [versionEntry],
            $position: 0,
          },
        },
      }
    );

    // 15. Cleanup temporary files
    fs.rmSync(extractDir, { recursive: true, force: true });
    fs.unlinkSync(tempFilePath);

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Failed to update server" },
        { status: 500 }
      );
    }

    // 16. Return updated server
    const updatedServer = await db
      .collection("customServers")
      .findOne({ _id: new ObjectId(serverId) });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedServer?._id.toString(),
        name: updatedServer?.name,
        version: updatedServer?.version,
        description: updatedServer?.description,
        updatedAt: updatedServer?.updatedAt,
        packageJson: updatedServer?.packageJson,
      },
      message: "Server updated successfully",
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to upload server",
      },
      { status: 500 }
    );
  }
}
```

## Security Considerations

### 1. File Size Limits

Add configuration in `next.config.ts`:

```typescript
const nextConfig = {
  api: {
    bodyParser: {
      sizeLimit: "10mb", // Adjust as needed
    },
  },
};
```

### 2. File Type Validation

```typescript
// Check MIME type
const mimeType = file.type;
if (
  mimeType !== "application/zip" &&
  mimeType !== "application/x-zip-compressed"
) {
  return NextResponse.json(
    { success: false, error: "Invalid file type" },
    { status: 400 }
  );
}
```

### 3. Virus Scanning (Optional)

For production, consider integrating virus scanning:

```bash
npm install clamav.js
```

```typescript
import clamav from "clamav.js";

// Scan file before processing
const scanResult = await clamav.scan(tempFilePath);
if (!scanResult.isClean) {
  // Handle infected file
}
```

### 4. Rate Limiting

Implement rate limiting for upload endpoint:

```typescript
import rateLimit from "express-rate-limit";

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 uploads per window
});
```

## Testing

### 1. Manual Test with cURL

```bash
# Create a test ZIP file
cd test-server
zip -r ../test-server.zip .

# Upload with API token
curl -X POST \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -F "file=@test-server.zip" \
  http://localhost:3000/api/custom-servers/YOUR_SERVER_ID/upload
```

### 2. Test with CLI

```bash
# Pull a server
fusion-mcp server pull abc123

# Make changes
cd ./servers/MyServer
# Edit files...

# Push changes
fusion-mcp server push abc123
```

### 3. Expected Response

Success:

```json
{
  "success": true,
  "data": {
    "id": "abc123",
    "name": "MyServer",
    "version": "1.2.1",
    "description": "My custom server",
    "updatedAt": "2024-01-15T12:00:00Z",
    "packageJson": { ... }
  },
  "message": "Server updated successfully"
}
```

Error:

```json
{
  "success": false,
  "error": "Invalid package: package.json not found"
}
```

## Validation Rules

### Required Files

- ✅ `package.json` must exist
- ✅ Entry file (from package.json main) must exist
- ✅ Entry file must contain valid JavaScript/TypeScript

### package.json Requirements

```json
{
  "name": "required",
  "version": "optional (auto-incremented)",
  "description": "optional",
  "main": "required",
  "mcpServers": "optional (for MCP config)"
}
```

### MCP Validation (Optional Enhancement)

Run MCP validation on uploaded code:

```typescript
import { validateMCPServer } from "@/lib/mcp-validator";

const validation = await validateMCPServer(serverCode);
if (!validation.valid) {
  return NextResponse.json(
    {
      success: false,
      error: "MCP validation failed",
      details: validation.errors,
    },
    { status: 400 }
  );
}
```

## Error Handling

### Common Errors

| Error             | Status | Cause                                  |
| ----------------- | ------ | -------------------------------------- |
| Unauthorized      | 401    | Invalid/missing API token              |
| No file provided  | 400    | Missing file in form data              |
| Invalid file type | 400    | Not a ZIP file                         |
| Invalid package   | 400    | Missing package.json or entry file     |
| Server not found  | 404    | Invalid server ID or not owned by user |
| Upload failed     | 500    | Database or file system error          |

## Monitoring & Logging

### Log Upload Events

```typescript
// Log successful uploads
console.log({
  event: "server_upload",
  userId: auth.userId,
  serverId: serverId,
  serverName: packageJson.name,
  oldVersion: existingServer.version,
  newVersion: newVersion,
  fileSize: buffer.length,
  timestamp: new Date(),
});
```

### Track Metrics

- Upload frequency
- File sizes
- Success/failure rates
- Popular servers
- User activity

## Next Steps

1. ✅ Implement `/api/custom-servers/[id]/upload` endpoint
2. ⏳ Add file size validation
3. ⏳ Test with CLI push command
4. ⏳ Add comprehensive error handling
5. ⏳ Implement rate limiting
6. ⏳ Add upload progress tracking (optional)
7. ⏳ Deploy to production

## Additional Features (Future)

### 1. Upload Progress

- WebSocket connection for real-time progress
- Chunked uploads for large files

### 2. Diff Generation

- Compare uploaded version with previous
- Generate and store diff information

### 3. Rollback Integration

- Automatically create rollback point before upload
- Easy rollback to pre-upload state

### 4. Validation Hooks

- Pre-upload validation
- Post-upload testing
- Automated deployment checks

---

**Status**: Ready for Implementation  
**Priority**: HIGH (Required for CLI push functionality)  
**Estimated Time**: 2-3 hours
