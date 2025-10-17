/**
 * Server Package Creator
 *
 * Creates downloadable ZIP packages for custom servers
 */

import JSZip from "jszip";
import { ServerGenerationResult } from "./generator";

export interface PackageFile {
  path: string;
  content: string;
}

/**
 * Create a ZIP package from generated server files
 */
export async function createServerPackage(
  serverName: string,
  generatedFiles: ServerGenerationResult
): Promise<Blob> {
  const zip = new JSZip();

  // Add main server file
  zip.file("server.js", generatedFiles.serverCode);

  // Add package.json
  zip.file("package.json", generatedFiles.packageJson);

  // Add HTTP transport
  zip.file("http-sse-transport.js", generatedFiles.httpTransport);

  // Add README
  zip.file("README.md", generatedFiles.readme);

  // Add MCP config as a separate file (not in servers wrapper)
  zip.file(
    "mcp-config.json",
    JSON.stringify(generatedFiles.mcpConfig, null, 2)
  );

  // Add .gitignore
  zip.file(
    ".gitignore",
    `node_modules/
*.log
.DS_Store
.env
.env.local
`
  );

  // Add installation instructions
  zip.file(
    "INSTALL.md",
    `# Installation Instructions

## Quick Start

1. Extract this ZIP file to your desired location
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Update your MCP configuration:
   - Open your \`mcp.json\` file (usually in \`~/Library/Application Support/Code/User/mcp.json\`)
   - Add the contents from \`mcp-config.json\` to the \`servers\` section
   
4. Run the server:
   \`\`\`bash
   npm start        # STDIO mode (recommended for Claude Desktop)
   npm run start-http  # HTTP mode
   \`\`\`

## Configuration

Make sure all backend servers referenced by this custom server are also configured in your \`mcp.json\`.

See \`README.md\` for more details.
`
  );

  // Generate the ZIP blob
  const blob = await zip.generateAsync({ type: "blob" });
  return blob;
}

/**
 * Create package files array (for API responses)
 */
export function createPackageFiles(
  generatedFiles: ServerGenerationResult
): PackageFile[] {
  return [
    {
      path: "server.js",
      content: generatedFiles.serverCode,
    },
    {
      path: "package.json",
      content: generatedFiles.packageJson,
    },
    {
      path: "http-sse-transport.js",
      content: generatedFiles.httpTransport,
    },
    {
      path: "README.md",
      content: generatedFiles.readme,
    },
    {
      path: "mcp-config.json",
      content: JSON.stringify(generatedFiles.mcpConfig, null, 2),
    },
  ];
}

/**
 * Get package filename
 */
export function getPackageFilename(
  serverName: string,
  version?: string
): string {
  const sanitizedName = serverName.toLowerCase().replace(/\s+/g, "-");
  const versionSuffix = version ? `-v${version}` : "";
  return `${sanitizedName}${versionSuffix}.zip`;
}
