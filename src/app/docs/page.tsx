"use client";

import { useState, useMemo, useEffect } from "react";
import { MotionDiv,AnimatePresence } from "@/lib/motion";
import {
  Book,
  Zap,
  Server,
  Workflow,
  Terminal,
  Lock,
  Package,
  Code,
  Users,
  Globe,
  Shield,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  GitBranch,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";

// Static documentation sections data
const docSections = [
  {
    id: "getting-started",
    title: "Getting Started",
    icon: Zap,
    color: "from-yellow-500 to-orange-500",
    description: "Quick start guide to begin using Fusion MCP Hub",
    subsections: [
        {
          title: "What is Fusion MCP Hub?",
          content:
            "Fusion MCP Hub is a universal platform for building, deploying, and managing Model Context Protocol (MCP) servers. It provides both a visual web interface and a powerful CLI tool (fmcp) for developers.",
          links: [
            { name: "About Fusion MCP", href: "/about" },
            { name: "Platform Overview", href: "/" },
          ],
        },
        {
          title: "Quick Start",
          content:
            "Get started in 3 simple steps: 1) Sign in with GitHub, 2) Browse or create a custom server, 3) Download and configure for your AI assistant.",
          links: [
            { name: "Sign Up", href: "/auth/register" },
            { name: "Browse Servers", href: "/servers" },
          ],
        },
        {
          title: "Installation",
          content:
            "Run the CLI instantly with npx (no installation required): npx fusion-mcp-cli auth login. For convenience, create an alias: alias fmcp=\"npx fusion-mcp-cli\"",
          links: [{ name: "CLI Documentation", href: "#cli-reference" }],
        },
      ],
    },
    {
      id: "mcp-servers",
      title: "MCP Servers",
      icon: Server,
      color: "from-blue-500 to-cyan-500",
      description: "Browse and configure pre-built MCP servers",
      subsections: [
        {
          title: "Available Servers",
          content:
            "Fusion MCP Hub offers 9+ pre-built servers including Salesforce (151 tools), Atlassian (27 tools), Box (42 tools), IBM Carbon Design, and more.",
          links: [{ name: "Browse All Servers", href: "/servers" }],
        },
        {
          title: "Server Configuration",
          content:
            "Each server comes with detailed configuration instructions. Most servers support both STDIO and HTTP protocols with environment variable configuration.",
          links: [{ name: "View Servers", href: "/servers" }],
        },
        {
          title: "Connection Types",
          content:
            "MCP servers support two connection protocols: STDIO (standard input/output) for local processes, and HTTP for remote server connections.",
        },
      ],
    },
    {
      id: "custom-servers",
      title: "Custom Server Builder",
      icon: Code,
      color: "from-purple-500 to-pink-500",
      description: "Create personalized servers with selected tools",
      subsections: [
        {
          title: "Building Custom Servers",
          content:
            "Use the Custom Server Builder to select from 238+ tools across multiple categories. Choose only the tools you need to avoid context overload.",
          links: [{ name: "Open Server Builder", href: "/custom-server" }],
        },
        {
          title: "Tool Selection",
          content:
            "Browse tools by category (Enterprise CRM, Collaboration, Cloud Storage, etc.) and add them to your custom server configuration.",
          links: [{ name: "Build Server", href: "/custom-server" }],
        },
        {
          title: "Configuration Methods",
          content:
            "Upload config files via drag-and-drop, paste JSON directly, pull from GitHub, or build from scratch using our visual interface.",
          links: [{ name: "Custom Server Page", href: "/custom-server" }],
        },
        {
          title: "Package & Download",
          content:
            "Download your custom server as a ready-to-use package with config files, installation scripts, and documentation.",
        },
      ],
    },
    {
      id: "composition",
      title: "Smart Composition",
      icon: GitBranch,
      color: "from-green-500 to-emerald-500",
      description: "AI-powered workflow composition and server recommendations",
      subsections: [
        {
          title: "Workflow Composition",
          content:
            "Describe your workflow in natural language and get AI-powered recommendations for the optimal combination of MCP servers and tools.",
          links: [{ name: "Try Composition", href: "/composition" }],
        },
        {
          title: "AI Analysis",
          content:
            "Our Smart Composition Engine analyzes your requirements and suggests the most relevant tools, avoiding redundancy and conflicts.",
          links: [{ name: "Composition Engine", href: "/composition" }],
        },
        {
          title: "Testing Workflows",
          content:
            "Test your composed workflows with real-time previews and tool execution testing before deployment.",
        },
      ],
    },
    {
      id: "cli-reference",
      title: "CLI Reference (fmcp)",
      icon: Terminal,
      color: "from-orange-500 to-red-500",
      description: "Command-line interface for managing both custom and community MCP servers with workspace integration. Custom servers support full development workflow (create, pull, push), while community servers support installation and configuration. Install with `npm install -g fusion-mcp-cli`.",
      subsections: [
        {
          title: "Installation & Setup",
          content:
            "Get started with the Fusion MCP CLI. Manage both custom servers (full development workflow) and community servers (installation and configuration). Run instantly with npx (no installation required) or install globally if preferred.",
          codeBlock: {
            language: "bash",
            code: `# Run with npx (recommended - no installation needed)
npx fusion-mcp-cli --version

# Or install globally (requires permissions)
npm install -g fusion-mcp-cli

# Create an alias for convenience
alias fmcp="npx fusion-mcp-cli"

# Get help
npx fusion-mcp-cli --help`,
          },
        },
        {
          title: "Authentication Commands",
          content:
            "Manage authentication and API tokens for accessing your Fusion MCP Hub account. The API URL is required to specify which deployment you're connecting to.",
          codeBlock: {
            language: "bash",
            code: `# Login with API token (URL required)
fmcp auth login -u https://fusion-mcp-hub.vercel.app -t <your-token>

# For local development
fmcp auth login -u http://localhost:3000 -t <your-token>

# Check authentication status
fmcp auth status

# Logout and clear credentials
fmcp auth logout`,
          },
        },
        {
          title: "Workspace Commands",
          content:
            "Organize and manage workspaces for team collaboration and server organization.",
          codeBlock: {
            language: "bash",
            code: `# List all workspaces
fmcp workspace list

# View workspace details
fmcp workspace info <workspace-id>

# Switch to a workspace
fmcp workspace use <workspace-id>

# Create new workspace
fmcp workspace create <workspace-name>

# Show current workspace
fmcp workspace current`,
          },
        },
        {
          title: "Server Management: List & Info",
          content:
            "Browse and inspect custom servers in your workspace. These commands only work with custom servers you've created - community servers are not accessible via CLI.",
          codeBlock: {
            language: "bash",
            code: `# List all custom servers
fmcp server list

# List with short IDs (easier to copy)
fmcp server list --short-id

# List servers in specific workspace
fmcp server list -w <workspace-id>

# Get detailed server information
fmcp server info <server-id>`,
          },
        },
        {
          title: "Server Management: Pull (Download)",
          content:
            "Download your custom MCP servers to your local machine for development and customization. Only custom servers can be pulled - community servers must be added to a custom server first.",
          codeBlock: {
            language: "bash",
            code: `# Pull to default location (./servers)
fmcp server pull <server-id>

# Pull with automatic dependency installation
fmcp server pull <server-id> --install

# Pull to custom directory
fmcp server pull <server-id> -o ~/projects/mcp-servers
fmcp server pull <server-id> --output /path/to/directory`,
          },
        },
        {
          title: "Server Management: Install Dependencies",
          content:
            "Install npm dependencies for pulled servers. Use --install flag during pull for automatic installation.",
          codeBlock: {
            language: "bash",
            code: `# Install dependencies manually
fmcp server install <server-id>

# Or use --install during pull (recommended)
fmcp server pull <server-id> --install`,
          },
        },
        {
          title: "Server Management: Push (Upload)",
          content:
            "Upload local changes back to Fusion MCP Hub with semantic versioning.",
          codeBlock: {
            language: "bash",
            code: `# Push with auto-detect directory
fmcp server push <server-id>

# Push from custom directory
fmcp server push <server-id> -d ./servers/my-server

# Patch version (bug fixes) 1.0.0 → 1.0.1
fmcp server push <server-id> --patch -m "Fixed validation bug"

# Minor version (new features) 1.0.0 → 1.1.0
fmcp server push <server-id> --minor -m "Added search tool"

# Major version (breaking changes) 1.0.0 → 2.0.0
fmcp server push <server-id> --major -m "Breaking: New API structure"`,
          },
        },
        {
          title: "Config Management: Claude Desktop",
          content:
            "Automatically configure MCP servers for Claude Desktop with one command.",
          codeBlock: {
            language: "bash",
            code: `# Add server to Claude Desktop
fmcp config add <server-id> --tool claude

# List configured servers
fmcp config list --tool claude

# Remove server
fmcp config remove <server-name> --tool claude

# Show config file location
fmcp config path --tool claude

# Open config in editor
fmcp config edit --tool claude`,
          },
        },
        {
          title: "Config Management: IBM Bob IDE",
          content:
            "Configure MCP servers for IBM Bob IDE at global or project level.",
          codeBlock: {
            language: "bash",
            code: `# Add server globally
fmcp config add <server-id> --tool bob

# Add server to project (.Bob/mcp.json)
fmcp config add <server-id> --tool bob --project

# List global servers
fmcp config list --tool bob

# List project servers
fmcp config list --tool bob --project

# Remove server
fmcp config remove <server-name> --tool bob --project

# Show config paths
fmcp config path --tool bob
fmcp config path --tool bob --project`,
          },
        },
        {
          title: "Config Management: GitHub Copilot Chat",
          content:
            "Configure MCP servers for GitHub Copilot Chat in VS Code at user-wide or project level.",
          codeBlock: {
            language: "bash",
            code: `# Add server user-wide (settings.json)
fmcp config add <server-id> --tool copilot

# Add server to project (.vscode/mcp.json)
fmcp config add <server-id> --tool copilot --project

# List user-wide servers
fmcp config list --tool copilot

# List project servers
fmcp config list --tool copilot --project

# Remove server
fmcp config remove <server-name> --tool copilot

# Show config paths
fmcp config path --tool copilot
fmcp config path --tool copilot --project`,
          },
        },
        {
          title: "Config Management: Transport Options",
          content:
            "Configure servers with different transport protocols: STDIO (default) or HTTP.",
          codeBlock: {
            language: "bash",
            code: `# Use STDIO transport (default, local process)
fmcp config add <server-id> --tool claude --transport stdio

# Use HTTP transport (remote server)
fmcp config add <server-id> --tool claude --transport http --port 3000

# Force overwrite existing config
fmcp config add <server-id> --tool claude --force`,
          },
        },
        {
          title: "Complete Workflows: Quick Setup",
          content:
            "End-to-end workflow to install and configure a server for Claude Desktop in under 2 minutes.",
          codeBlock: {
            language: "bash",
            code: `# 1. Authenticate
fmcp auth login

# 2. Pull server with auto-install
fmcp server pull my-server-123 --install

# 3. Configure for Claude Desktop
fmcp config add my-server-123 --tool claude

# 4. Verify configuration
fmcp config list --tool claude

# 5. Restart Claude Desktop to use the server`,
          },
        },
        {
          title: "Complete Workflows: Multi-Tool Setup",
          content:
            "Configure the same server across multiple AI tools for maximum flexibility.",
          codeBlock: {
            language: "bash",
            code: `# Pull and install once
fmcp server pull my-server --install

# Configure for all tools
fmcp config add my-server --tool claude
fmcp config add my-server --tool bob
fmcp config add my-server --tool copilot --project

# Verify all configurations
fmcp config list --tool claude
fmcp config list --tool bob
fmcp config list --tool copilot --project`,
          },
        },
        {
          title: "Complete Workflows: Team Collaboration",
          content:
            "Set up shared MCP servers for team projects with version control.",
          codeBlock: {
            language: "bash",
            code: `# 1. Navigate to project
cd /path/to/project

# 2. Pull team servers
fmcp server pull team-analytics --install
fmcp server pull team-database --install

# 3. Configure at project level
fmcp config add team-analytics --tool copilot --project
fmcp config add team-database --tool copilot --project

# 4. Commit to version control
git add .vscode/mcp.json
git commit -m "Add MCP server configuration"

# Team members can now use these servers automatically`,
          },
        },
        {
          title: "Complete Workflows: Development & Updates",
          content:
            "Workflow for making changes to servers and pushing updates with proper versioning.",
          codeBlock: {
            language: "bash",
            code: `# 1. Pull server
fmcp server pull abc12345 --install

# 2. Make changes in ./servers/my-server/

# 3. Test changes locally

# 4. Push with appropriate version bump
# Bug fix
fmcp server push abc12345 --patch -m "Fixed validation bug"

# New feature
fmcp server push abc12345 --minor -m "Added search tool"

# Breaking change
fmcp server push abc12345 --major -m "Breaking: New API"`,
          },
        },
        {
          title: "Quick Reference: All Commands",
          content:
            "Complete command reference organized by category for quick lookup.",
          codeBlock: {
            language: "bash",
            code: `# Authentication
fmcp auth login | status | logout

# Workspaces
fmcp workspace list | info <id> | use <id> | create <name>

# Custom Server Management
fmcp server list [--short-id] [-w <workspace-id>]
fmcp server info <id>
fmcp server pull <id> [--install] [-o <dir>]
fmcp server install <id>
fmcp server push <id> [--patch|--minor|--major] [-m "msg"]

# Community Server Management
fmcp community list [--short-id] [--category <cat>]
fmcp community info <server-name>
fmcp community search <query>
fmcp community install <server> --tool <tool> [-o <dir>]
fmcp community configure <url> --tool <tool>
fmcp community installed

# Configuration (All Tools)
fmcp config add <id> --tool <claude|bob|copilot> [--project]
fmcp config list --tool <tool> [--project]
fmcp config remove <name> --tool <tool> [--project]
fmcp config path --tool <tool> [--project]
fmcp config edit --tool <tool> [--project]`,
          },
        },
        {
          title: "Quick Reference: Config File Locations",
          content:
            "Know where your configuration files are stored for each AI tool.",
          codeBlock: {
            language: "text",
            code: `macOS Locations:

Claude Desktop:
~/Library/Application Support/Claude/claude_desktop_config.json

IBM Bob IDE (Global):
~/Library/Application Support/Bob-IDE/User/globalStorage/
  ibm.bob-code/settings/mcp_settings.json

IBM Bob IDE (Project):
<project-root>/.Bob/mcp.json

GitHub Copilot Chat (User-wide):
~/Library/Application Support/Code/User/mcp.json

GitHub Copilot Chat (Project):
<project-root>/.vscode/mcp.json

Default Server Storage:
~/.fusion-mcp/servers/`,
          },
        },
        {
          title: "Pro Tips: Installation",
          content:
            "Best practices for installing and managing server dependencies.",
          codeBlock: {
            language: "bash",
            code: `# ✅ Always use --install flag for convenience
fmcp server pull <id> --install

# ✅ Verify installation succeeded
fmcp config list --tool claude

# ⚠️ Manual install if auto-install fails
cd ./servers/my-server/my-server
npm install`,
          },
        },
        {
          title: "Pro Tips: Version Control",
          content: "Guidelines for choosing the right semantic version bump.",
          codeBlock: {
            language: "text",
            code: `PATCH (--patch): 1.0.0 → 1.0.1
• Bug fixes
• Typo corrections
• Documentation updates
• Small tweaks (< 1 hour work)

MINOR (--minor): 1.0.0 → 1.1.0
• New tools added
• New features
• Backward compatible changes
• Medium updates (1-3 days work)

MAJOR (--major): 1.0.0 → 2.0.0
• Breaking API changes
• Tool removals
• Structure changes
• Major refactoring`,
          },
        },
        {
          title: "Pro Tips: Team Projects",
          content:
            "Best practices for sharing MCP configurations in team projects.",
          codeBlock: {
            language: "bash",
            code: `# Use project-level configs for team projects
fmcp config add <id> --tool copilot --project

# Commit config files to version control
git add .vscode/mcp.json
git commit -m "Add MCP server config"

# Team members automatically get the config
git pull

# Document server setup in README.md`,
          },
        },
        {
          title: "Pro Tips: Organization",
          content:
            "Keep your pulled servers organized with structured directories.",
          codeBlock: {
            language: "bash",
            code: `# By environment
fmcp server pull <id> -o ~/mcp/production --install
fmcp server pull <id> -o ~/mcp/development --install

# By project/client
fmcp server pull <id> -o ~/projects/acme/servers --install
fmcp server pull <id> -o ~/projects/beta/servers --install

# By category
fmcp server pull <id> -o ~/mcp/crm-servers --install
fmcp server pull <id> -o ~/mcp/analytics-servers --install`,
          },
        },
        {
          title: "Community Servers: Browse & Search",
          content:
            "Discover and search through our curated collection of community MCP servers including integrations for Salesforce, Notion, GitHub, and more.",
          codeBlock: {
            language: "bash",
            code: `# List all available community servers
fmcp community list

# Show compact view with IDs only
fmcp community list --short-id

# Search by name or description
fmcp community search salesforce
fmcp community search "notion api"

# Filter by category
fmcp community list --category business`,
          },
        },
        {
          title: "Community Servers: Server Details",
          content:
            "View comprehensive information about any community server including available tools, setup requirements, and configuration options.",
          codeBlock: {
            language: "bash",
            code: `# Get detailed server information
fmcp community info salesforce-mc

# Shows:
# - Server description and version
# - Available tools/capabilities
# - Installation requirements
# - Configuration instructions
# - Environment variables needed`,
          },
        },
        {
          title: "Community Servers: Installation",
          content:
            "Install community servers with automatic configuration for your preferred AI tool. Supports npm packages, Git repositories, and remote servers.",
          codeBlock: {
            language: "bash",
            code: `# Install from npm registry (most common)
fmcp community install salesforce-mc --tool claude

# Install from Git repository
fmcp community install git+https://github.com/user/server --tool bob

# Install remote server (no local files)
fmcp community install https://api.example.com --tool copilot

# Install to custom directory
fmcp community install notion-mc --tool claude -o ~/my-servers

# Skip automatic configuration
fmcp community install github-mc --no-configure`,
          },
        },
        {
          title: "Community Servers: Configuration",
          content:
            "Configure community servers for your AI tools. Particularly useful for remote servers that don't require local installation.",
          codeBlock: {
            language: "bash",
            code: `# Configure for Claude Desktop
fmcp community configure https://api.example.com --tool claude

# Configure for IBM Bob IDE
fmcp community configure https://remote-mcp.com --tool bob

# Configure for GitHub Copilot Chat (project-level)
fmcp community configure https://mcp-service.com --tool copilot --project

# View server metadata
cat ~/.fusion-mcp/community/<server-name>/metadata.json`,
          },
        },
        {
          title: "Community Servers: Installed Servers",
          content:
            "View all community servers you've installed and manage their configurations across different AI tools.",
          codeBlock: {
            language: "bash",
            code: `# List all installed community servers
fmcp community installed

# Shows:
# - Server name and version
# - Installation directory
# - Configured tools (Claude, Bob, Copilot)
# - Installation date and source

# Remove from config if needed
fmcp config remove <server-name> --tool claude`,
          },
        },
        {
          title: "Community Servers: Complete Workflow",
          content:
            "End-to-end example: Discover, install, and start using a community server in under 1 minute.",
          codeBlock: {
            language: "bash",
            code: `# 1. Search for a server
fmcp community search salesforce

# 2. View server details
fmcp community info salesforce-mc

# 3. Install with auto-configuration
fmcp community install salesforce-mc --tool claude

# 4. Verify installation
fmcp community installed

# 5. Check configuration
fmcp config list --tool claude

# 6. Restart Claude Desktop and start using Salesforce tools!`,
          },
        },
      ],
    },
    {
      id: "proxy-reference",
      title: "Proxy for Local Servers",
      icon: Server,
      color: "from-purple-500 to-pink-500",
      description:
        "WebSocket proxy for testing local stdio-based MCP servers from your browser. Supports Claude Desktop, IBM Bob IDE, and GitHub Copilot Chat configurations.",
      subsections: [
        {
          title: "What is the Proxy?",
          content:
            "The Fusion MCP Proxy bridges browser-based playgrounds to local stdio-based MCP servers. Many MCP servers use stdio transport (spawning a process with stdin/stdout). Browsers can't spawn processes due to security restrictions. The proxy solves this by running on your local machine, spawning MCP servers, and exposing a WebSocket interface at ws://localhost:8080.",
          links: [{ name: "Full Proxy Documentation", href: "/docs/proxy" }],
        },
        {
          title: "Installation",
          content:
            "Install the proxy globally using npm. This provides two commands: fmcp-proxy (short alias ⚡) and fusion-mcp-proxy (full name).",
          codeBlock: {
            language: "bash",
            code: `# Install globally
npm install -g fusion-mcp-proxy

# Verify installation (use either command)
fmcp-proxy --version
# or
fusion-mcp-proxy --version`,
          },
        },
        {
          title: "Quick Start",
          content:
            "Start the proxy with your preferred MCP client configuration. The proxy will automatically read server configs from Claude Desktop, IBM Bob IDE, or GitHub Copilot Chat.",
          codeBlock: {
            language: "bash",
            code: `# Start with Claude Desktop config
fmcp-proxy start --client claude

# Start with IBM Bob IDE config
fmcp-proxy start --client bob

# Start with GitHub Copilot Chat config
fmcp-proxy start --client copilot

# Auto-detect (tries all supported clients)
fmcp-proxy start`,
          },
        },
        {
          title: "Configuration File Locations",
          content:
            "The proxy automatically reads from these locations based on the --client flag. You can also specify a custom path with --config.",
          codeBlock: {
            language: "text",
            code: `Claude Desktop:
~/Library/Application Support/Claude/claude_desktop_config.json

IBM Bob IDE (Global):
~/Library/Application Support/Bob-IDE/User/globalStorage/
  ibm.bob-code/settings/mcp_settings.json

IBM Bob IDE (Project):
<project-root>/.Bob/mcp.json

GitHub Copilot Chat (User):
~/Library/Application Support/Code/User/mcp.json

GitHub Copilot Chat (Project):
<project-root>/.vscode/mcp.json`,
          },
        },
        {
          title: "Custom Config Path",
          content:
            "Override the default client config locations with a custom path to your MCP configuration file.",
          codeBlock: {
            language: "bash",
            code: `# Use custom config file
fmcp-proxy start --config /path/to/mcp.json

# Custom config with custom port
fmcp-proxy start --config ~/my-mcp.json --port 9000`,
          },
        },
        {
          title: "Advanced Options",
          content:
            "Customize the proxy server with additional options for port, host, authentication, and logging.",
          codeBlock: {
            language: "bash",
            code: `# Custom port
fmcp-proxy start --port 9000

# Custom host (e.g., for Docker)
fmcp-proxy start --host 0.0.0.0

# With authentication token
fmcp-proxy start --token your-secret-token

# Debug logging
fmcp-proxy start --log-level debug

# Combine options
fmcp-proxy start --client claude --port 9000 --log-level debug`,
          },
        },
        {
          title: "Using in Playground",
          content:
            "Once the proxy is running, test your local servers from the Fusion MCP Hub playground.",
          codeBlock: {
            language: "text",
            code: `1. Start the proxy: fmcp-proxy start --client claude
2. Open playground: https://your-hub.vercel.app/playground
3. Add server connection:
   - Mode: Proxy (ws://localhost:8080)
   - Server ID: your-server-name
4. Test tools in AI chat interface

The proxy automatically spawns your local server and forwards 
tool calls between the browser and your local process.`,
          },
        },
        {
          title: "How It Works",
          content:
            "Architecture diagram showing the data flow from browser through proxy to local MCP server.",
          codeBlock: {
            language: "text",
            code: `┌──────────────────────────────────────────┐
│ Browser (Deployed Web App)              │
│  [Playground UI]                        │
│         │                                │
│         │ WebSocket (ws://localhost:8080)│
│         ▼                                │
└──────────────────────────────────────────┘
         │
         │
┌────────▼──────────────────────────────────┐
│ Your Local Machine                        │
│  [Fusion MCP Proxy]                       │
│         │                                  │
│         │ Spawns process & uses stdio     │
│         ▼                                  │
│  [Local MCP Server Process]               │
│    - Reads from stdin                     │
│    - Writes to stdout                     │
│    - Executes tools                       │
└───────────────────────────────────────────┘`,
          },
        },
        {
          title: "Troubleshooting",
          content:
            "Common issues and solutions when working with the proxy server.",
          codeBlock: {
            language: "bash",
            code: `# Config file not found
fmcp-proxy start --config ~/path/to/mcp.json

# Port already in use
fmcp-proxy start --port 9000

# Enable debug logging
fmcp-proxy start --log-level debug

# Check proxy version
fusion-mcp-proxy --version`,
          },
        },
      ],
    },
    {
      id: "authentication",
      title: "Authentication & Security",
      icon: Lock,
      color: "from-red-500 to-rose-500",
      description: "Secure authentication and access control",
      subsections: [
        {
          title: "GitHub Authentication",
          content:
            "Sign in securely using your GitHub account with NextAuth.js integration.",
          links: [{ name: "Sign In", href: "/login" }],
        },
        {
          title: "API Tokens",
          content:
            "Generate API tokens for CLI authentication and programmatic access to your servers.",
        },
        {
          title: "Workspace Isolation",
          content:
            "Organize servers into workspaces with team-based access control and permissions.",
          links: [{ name: "Manage Workspaces", href: "/workspaces" }],
        },
      ],
    },
    {
      id: "deployment",
      title: "Deployment & Integration",
      icon: Package,
      color: "from-indigo-500 to-violet-500",
      description: "Deploy servers to various platforms and AI assistants",
      subsections: [
        {
          title: "Claude Desktop",
          content:
            "Download server packages and add them to Claude Desktop's configuration file for seamless integration.",
        },
        {
          title: "VS Code / Cursor",
          content:
            "Configure MCP servers in VS Code or Cursor IDE for enhanced AI-powered coding assistance.",
        },
        {
          title: "GitHub Copilot",
          content:
            "Integrate custom MCP servers with GitHub Copilot for expanded tool capabilities.",
        },
        {
          title: "Docker Deployment",
          content:
            "Deploy MCP servers as Docker containers for scalable, cloud-native deployments.",
        },
      ],
    },
    {
      id: "api-reference",
      title: "API Reference",
      icon: Book,
      color: "from-pink-500 to-purple-500",
      description: "REST API endpoints and MCP protocol specifications",
      subsections: [
        {
          title: "REST API Endpoints",
          content:
            "Fusion MCP Hub provides REST APIs for server management, tool testing, and workspace operations.",
          codeBlock: {
            language: "javascript",
            code: `// Upload custom server
POST /api/custom-servers/:id/upload

// Get server details
GET /api/servers/:id

// Test tool execution
POST /api/test-tool`,
          },
        },
        {
          title: "MCP Protocol",
          content:
            "Learn about the Model Context Protocol specification and how it enables AI assistants to interact with external tools.",
          links: [
            {
              name: "MCP Official Docs",
              href: "https://modelcontextprotocol.io",
              external: true,
            },
          ],
        },
        {
          title: "Tool Schemas",
          content:
            "Understand tool schema definitions, input parameters, and response formats for custom tool development.",
        },
      ],
    },
  ];

// Static resources data
const resources = [
  {
    title: "Official MCP Protocol",
    description: "Learn about the Model Context Protocol specification",
    icon: Globe,
    href: "https://modelcontextprotocol.io",
    external: true,
  },
  {
    title: "GitHub Repository",
    description: "View source code and contribute to the project",
    icon: Code,
    href: "https://github.com/yourusername/fusion-mcp-hub",
    external: true,
  },
  {
    title: "Community Support",
    description: "Join discussions and get help from the community",
    icon: Users,
    href: "/community",
    external: false,
  },
  {
    title: "Support Center",
    description: "Get technical support and contact our team",
    icon: Shield,
    href: "/support",
    external: false,
  },
];

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [activeSubsections, setActiveSubsections] = useState<{
    [key: string]: number | null;
  }>({});
  const [searchQuery, setSearchQuery] = useState("");

  const toggleSubsection = (sectionId: string, subsectionIndex: number) => {
    setActiveSubsections((prev) => ({
      ...prev,
      [sectionId]: prev[sectionId] === subsectionIndex ? null : subsectionIndex,
    }));
  };

  // Filter sections and subsections based on search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) {
      return docSections.map(section => ({ ...section, matchedSubsections: [] }));
    }

    const query = searchQuery.toLowerCase();
    
    return docSections
      .map((section) => {
        const matchesSection = 
          section.title.toLowerCase().includes(query) ||
          section.description.toLowerCase().includes(query);

        const matchedSubsectionIndices: number[] = [];
        const filteredSubsections = section.subsections.filter((subsection, idx) => {
          const matchesTitle = subsection.title.toLowerCase().includes(query);
          const matchesContent = subsection.content.toLowerCase().includes(query);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const matchesCode = (subsection as any).codeBlock?.code?.toLowerCase().includes(query);
          
          const isMatch = matchesTitle || matchesContent || matchesCode;
          if (isMatch && !matchesSection) {
            matchedSubsectionIndices.push(idx);
          }
          return isMatch;
        });

        // Include section if it matches or has matching subsections
        if (matchesSection || filteredSubsections.length > 0) {
          return {
            ...section,
            subsections: matchesSection ? section.subsections : filteredSubsections,
            matchedSubsections: matchedSubsectionIndices,
          };
        }
        
        return null;
      })
      .filter((section): section is NonNullable<typeof section> => section !== null);
  }, [searchQuery]);

  // Auto-expand sections and subsections when search results change
  useEffect(() => {
    if (searchQuery.trim() && filteredSections.length > 0) {
      // Auto-expand the first matching section
      const firstSection = filteredSections[0];
      setActiveSection(firstSection.id);
      
      // Auto-expand first matched subsection in the first section
      if (firstSection.matchedSubsections && firstSection.matchedSubsections.length > 0) {
        setActiveSubsections({
          [firstSection.id]: firstSection.matchedSubsections[0],
        });
      } else {
        // If no specific match, open the first subsection
        setActiveSubsections({
          [firstSection.id]: 0,
        });
      }
    }
  }, [filteredSections, searchQuery]);

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-950 text-white relative">
        {/* Grid Pattern Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black,transparent)]"></div>
        {/* Content */}
        <div className="relative z-10">
          {/* Hero Section */}
          <div className="relative overflow-hidden border-b border-slate-800">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10" />
            <div className="relative max-w-7xl mx-auto px-6 py-12">
              <MotionDiv
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center"
              >
                <div className="inline-flex items-center space-x-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-3 py-1.5 mb-4">
                  <Book className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-xs text-blue-300">Documentation</span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                  Fusion MCP Hub Documentation
                </h1>
                <p className="text-base text-gray-400 max-w-3xl mx-auto mb-6">
                  Comprehensive guides, API references, and tutorials to help
                  you build, deploy, and manage MCP servers
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    href="#getting-started"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors text-sm"
                  >
                    <Zap className="w-4 h-4" />
                    Quick Start
                  </Link>
                  <Link
                    href="/composition"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-colors border border-gray-700 text-sm"
                  >
                    <Workflow className="w-4 h-4" />
                    Try Composition
                  </Link>
                </div>
              </MotionDiv>
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-7xl mx-auto px-6 py-10">
            {/* Search Bar */}
            <MotionDiv
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8"
            >
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search commands, topics, or documentation..."
                  className="w-full pl-12 pr-12 py-3.5 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                    aria-label="Clear search"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              {searchQuery && (
                <p className="text-center text-sm text-gray-400 mt-3">
                  Found {filteredSections.length} section{filteredSections.length !== 1 ? 's' : ''} matching &quot;{searchQuery}&quot;
                </p>
              )}
            </MotionDiv>

            {/* Documentation Sections */}
            <div className="space-y-6 mb-12">
              {filteredSections.length === 0 ? (
                <div className="text-center py-16">
                  <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-300 mb-2">No results found</h3>
                  <p className="text-gray-500">Try adjusting your search query or browse all sections below</p>
                </div>
              ) : (
                filteredSections.map((section, index) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;

                return (
                  <MotionDiv
                    key={section.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    viewport={{ once: true }}
                    id={section.id}
                    className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() =>
                        setActiveSection(isActive ? null : section.id)
                      }
                      className="w-full flex items-center justify-between p-5 hover:bg-gray-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2.5 rounded-lg bg-gradient-to-br ${section.color} bg-opacity-10`}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="text-left">
                          <h2 className="text-lg font-bold text-white mb-0.5">
                            {section.title}
                          </h2>
                          <p className="text-gray-400 text-xs">
                            {section.description}
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-gray-400 transition-transform ${
                          isActive ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isActive && (
                        <MotionDiv
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="border-t border-gray-800"
                        >
                          <div className="p-5 space-y-2.5">
                            {section.subsections.map((subsection, idx) => {
                              const isSubsectionActive =
                                activeSubsections[section.id] === idx;
                              const isHighlighted = 
                                searchQuery.trim() && 
                                section.matchedSubsections && 
                                section.matchedSubsections.includes(idx);

                              return (
                                <div
                                  key={idx}
                                  className={`border rounded-lg overflow-hidden transition-all ${
                                    isHighlighted
                                      ? "border-blue-500/50 bg-blue-500/5 shadow-lg shadow-blue-500/10"
                                      : "border-gray-800 bg-gray-800/30"
                                  }`}
                                >
                                  <button
                                    onClick={() =>
                                      toggleSubsection(section.id, idx)
                                    }
                                    className={`w-full flex items-center justify-between p-3.5 transition-colors text-left ${
                                      isHighlighted
                                        ? "hover:bg-blue-500/10"
                                        : "hover:bg-gray-700/30"
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <Terminal className={`w-3.5 h-3.5 flex-shrink-0 ${
                                        isHighlighted ? "text-blue-400" : "text-blue-400"
                                      }`} />
                                      <h3 className={`text-sm font-semibold ${
                                        isHighlighted ? "text-blue-300" : "text-white"
                                      }`}>
                                        {subsection.title}
                                      </h3>
                                      {isHighlighted && (
                                        <span className="ml-2 px-2 py-0.5 text-[10px] font-medium bg-blue-500/20 text-blue-300 rounded-full">
                                          Match
                                        </span>
                                      )}
                                    </div>
                                    <ChevronDown
                                      className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${
                                        isSubsectionActive ? "rotate-180" : ""
                                      }`}
                                    />
                                  </button>

                                  <AnimatePresence>
                                    {isSubsectionActive && (
                                      <MotionDiv
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="border-t border-gray-700"
                                      >
                                        <div className="p-3.5 space-y-2.5">
                                          <p className="text-gray-300 leading-relaxed text-xs">
                                            {subsection.content}
                                          </p>

                                          {("codeBlock" in subsection &&
                                            subsection.codeBlock) ? (
                                              <div className="bg-gray-950 border border-gray-700 rounded-lg p-3 font-mono text-xs overflow-x-auto">
                                                <pre className="text-gray-300">
                                                  <code>
                                                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                                    {(subsection as any).codeBlock.code}
                                                  </code>
                                                </pre>
                                              </div>
                                            ) : null}

                                          {("links" in subsection &&
                                            subsection.links &&
                                            subsection.links.length > 0) ? (
                                              <div className="flex flex-wrap gap-2.5">
                                                {subsection.links.map(
                                                  (link, linkIdx) => (
                                                    <Link
                                                      key={linkIdx}
                                                      href={link.href}
                                                      target={
                                                        "external" in link &&
                                                        link.external
                                                          ? "_blank"
                                                          : undefined
                                                      }
                                                      rel={
                                                        "external" in link &&
                                                        link.external
                                                          ? "noopener noreferrer"
                                                          : undefined
                                                      }
                                                      className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 transition-colors group text-xs"
                                                    >
                                                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                                      {link.name}
                                                      {("external" in link &&
                                                        link.external) ? (
                                                          <ExternalLink className="w-2.5 h-2.5" />
                                                        ) : null}
                                                    </Link>
                                                  )
                                                )}
                                              </div>
                                            ) : null}
                                        </div>
                                      </MotionDiv>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        </MotionDiv>
                      )}
                    </AnimatePresence>
                  </MotionDiv>
                );
              })
              )}
            </div>

            {/* Resources Section */}
            <MotionDiv
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <h2 className="text-2xl font-bold text-white mb-6 text-center">
                Additional Resources
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {resources.map((resource, index) => {
                  const Icon = resource.icon;
                  return (
                    <Link
                      key={index}
                      href={resource.href}
                      target={resource.external ? "_blank" : undefined}
                      rel={
                        resource.external ? "noopener noreferrer" : undefined
                      }
                      className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-blue-500/50 transition-all group"
                    >
                      <Icon className="w-7 h-7 text-blue-400 mb-3 group-hover:scale-110 transition-transform" />
                      <h3 className="text-base font-semibold text-white mb-1.5 flex items-center gap-2">
                        {resource.title}
                        {resource.external && (
                          <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
                        )}
                      </h3>
                      <p className="text-gray-400 text-xs">
                        {resource.description}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </MotionDiv>

            {/* Quick Links */}
            <MotionDiv
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-blue-800/30 rounded-xl p-6 text-center"
            >
              <h2 className="text-xl font-bold text-white mb-3">Need Help?</h2>
              <p className="text-gray-300 text-sm mb-5 max-w-2xl mx-auto">
                Can&apos;t find what you&apos;re looking for? Visit our support
                center or join the community for help.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/support"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors text-sm"
                >
                  <Shield className="w-4 h-4" />
                  Support Center
                </Link>
                <Link
                  href="/community"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-colors border border-gray-700 text-sm"
                >
                  <Users className="w-4 h-4" />
                  Join Community
                </Link>
              </div>
            </MotionDiv>
          </div>
        </div>{" "}
        {/* Close relative z-10 div */}
      </div>
      <Footer />
    </>
  );
}
