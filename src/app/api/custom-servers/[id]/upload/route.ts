import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { verifyApiToken } from "@/lib/auth/token-utils";
import JSZip from "jszip";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

export const runtime = "nodejs";
export const preferredRegion = "auto";

// Increase body size limit for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};

interface ServerMetadata {
  name: string;
  description?: string;
  main: string;
  mcpServers?: Record<string, unknown>;
  [key: string]: unknown;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let tempFilePath: string | null = null;
  let extractDir: string | null = null;

  try {
    // 1. Await params (Next.js 15 requirement)
    const { id: serverId } = await params;

    // 2. Verify authentication
    const auth = await verifyApiToken(request);
    if (!auth.valid || !auth.userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Parse multipart form data
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const versionBump = (formData.get("versionBump") as string) || "patch"; // major, minor, or patch
    const changeMessage = (formData.get("message") as string) || null;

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

    // 4. Check file size (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: "File size exceeds 10MB limit",
        },
        { status: 400 }
      );
    }

    // 5. Save file temporarily
    const tempDir = os.tmpdir();
    tempFilePath = path.join(tempDir, `upload-${Date.now()}-${file.name}`);
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(tempFilePath, buffer);

    // 6. Extract and validate ZIP contents
    extractDir = path.join(tempDir, `extract-${Date.now()}`);
    fs.mkdirSync(extractDir, { recursive: true });

    const zip = new JSZip();
    const zipContent = await zip.loadAsync(buffer);

    // Extract all files
    const extractPromises: Promise<void>[] = [];
    zipContent.forEach((relativePath, file) => {
      // Skip metadata file
      if (relativePath === ".fusion-mcp-metadata.json") {
        return;
      }

      const fullPath = path.join(extractDir!, relativePath);

      if (file.dir) {
        // Create directory
        extractPromises.push(
          Promise.resolve().then(() => {
            fs.mkdirSync(fullPath, { recursive: true });
          })
        );
      } else {
        // Extract file
        extractPromises.push(
          file.async("nodebuffer").then((content) => {
            const dir = path.dirname(fullPath);
            if (!fs.existsSync(dir)) {
              fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(fullPath, content);
          })
        );
      }
    });

    await Promise.all(extractPromises);

    // 7. Validate required files
    const packageJsonPath = path.join(extractDir, "package.json");
    if (!fs.existsSync(packageJsonPath)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid package: package.json not found",
        },
        { status: 400 }
      );
    }

    // 8. Read and validate package.json
    const packageJsonContent = fs.readFileSync(packageJsonPath, "utf-8");
    const packageJson: ServerMetadata = JSON.parse(packageJsonContent);

    if (!packageJson.name || !packageJson.main) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid package.json: missing name or main field",
        },
        { status: 400 }
      );
    }

    // 9. Read entry file content
    const entryFilePath = path.join(extractDir, packageJson.main);
    if (!fs.existsSync(entryFilePath)) {
      return NextResponse.json(
        {
          success: false,
          error: `Entry file not found: ${packageJson.main}`,
        },
        { status: 400 }
      );
    }

    const serverCode = fs.readFileSync(entryFilePath, "utf-8");

    // 10. Basic validation - check for required MCP patterns
    if (
      !serverCode.includes("StdioServerTransport") &&
      !serverCode.includes("Server")
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid server code: does not appear to be a valid MCP server",
        },
        { status: 400 }
      );
    }

    // 11. Connect to database
    const db = await getDatabase();

    // 12. Get existing server
    const existingServer = await db
      .collection("custom_servers")
      .findOne({ id: serverId, userEmail: auth.userEmail });

    if (!existingServer) {
      return NextResponse.json(
        { success: false, error: "Server not found" },
        { status: 404 }
      );
    }

    // 13. Increment version based on bump type
    const currentVersion = existingServer.version || "1.0.0";
    const versionParts = currentVersion.split(".").map(Number);

    let newVersion: string;
    switch (versionBump) {
      case "major":
        newVersion = `${versionParts[0] + 1}.0.0`;
        break;
      case "minor":
        newVersion = `${versionParts[0]}.${versionParts[1] + 1}.0`;
        break;
      case "patch":
      default:
        newVersion = `${versionParts[0]}.${versionParts[1]}.${
          versionParts[2] + 1
        }`;
        break;
    }

    // 14. Prepare update data
    const updateData = {
      name: packageJson.name,
      version: newVersion,
      description: packageJson.description || existingServer.description,
      code: serverCode,
      packageJson: packageJson,
      updatedAt: new Date(),
    };

    // 15. Create version history entry
    const defaultMessage = `Uploaded via CLI - Version ${currentVersion} → ${newVersion}`;
    const versionEntry = {
      version: existingServer.version,
      packageJson: existingServer.packageJson,
      code: existingServer.code,
      timestamp: existingServer.updatedAt || new Date(),
      changeType: "upload" as const,
      changedBy: auth.userEmail || "unknown",
      changes: changeMessage || defaultMessage,
    };

    // 16. Update server in database
    const result = await db
      .collection("custom_servers")
      .updateOne({ id: serverId }, {
        $set: updateData,
        $push: {
          changeHistory: {
            $each: [versionEntry],
            $position: 0,
            $slice: 50, // Keep last 50 versions
          },
        },
      } as unknown as Record<string, unknown>);

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { success: false, error: "Failed to update server" },
        { status: 500 }
      );
    }

    // 17. Return updated server
    const updatedServer = await db
      .collection("custom_servers")
      .findOne({ id: serverId });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedServer?.id,
        name: updatedServer?.name,
        version: updatedServer?.version,
        description: updatedServer?.description,
        updatedAt: updatedServer?.updatedAt,
        packageJson: updatedServer?.packageJson,
        status: updatedServer?.status || "active",
      },
      message: `Server updated successfully to version ${newVersion}`,
    });
  } catch (error: unknown) {
    console.error("Upload error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to upload server";
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  } finally {
    // 18. Cleanup temporary files
    try {
      if (tempFilePath && fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
      if (extractDir && fs.existsSync(extractDir)) {
        fs.rmSync(extractDir, { recursive: true, force: true });
      }
    } catch (cleanupError) {
      console.error("Cleanup error:", cleanupError);
    }
  }
}
