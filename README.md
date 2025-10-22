# Fusion MCP Hub

**The Universal Model Context Protocol Platform for AI-Powered Development**

A comprehensive web-based hub for discovering, managing, and deploying MCP (Model Context Protocol) servers. Build custom MCP servers with selected tools, validate configurations, and seamlessly integrate with Claude Desktop, IBM Bob IDE, and GitHub Copilot Chat.

🚀 **Live Demo**: [https://fusion-mcp-hub.vercel.app](https://fusion-mcp-hub.vercel.app)

---

## 🌟 **Key Features**

### 🎯 **Custom Server Builder**
Create personalized MCP servers with only the tools you need:
- **Tool Selection**: Browse and select from 238+ tools across 9+ specialized servers
- **Smart Filtering**: Filter by category, search by name, or browse by server
- **Multi-Transport**: Generated servers support both STDIO and HTTP protocols
- **One-Click Download**: Get a complete, ready-to-deploy server package
- **Auto-Configuration**: Includes setup instructions for popular AI tools

### 🔍 **MCP Configuration Validation**
Validate your MCP configurations before deployment:
- **Multiple Input Methods**: Upload file, drag-and-drop, or paste JSON
- **Real-Time Validation**: Instant feedback on configuration issues
- **Smart Detection**: Automatically identifies missing or misconfigured servers
- **Configuration Snippets**: Ready-to-use config snippets for missing servers
- **Setup Guidance**: Server-specific installation and configuration instructions

### 📦 **Server Gallery**
Browse and explore the complete MCP server ecosystem:
- **9+ Pre-Built Servers**: Specialized servers for different use cases
- **238+ Tools**: Comprehensive tool library across all servers
- **Live Testing**: Test tools directly in the browser before deployment
- **Detailed Documentation**: Complete guides for each server and tool
- **WebSocket Integration**: Real-time connection and testing capabilities

### 🔧 **Fusion MCP CLI**
Command-line interface for managing custom servers:
- **Server Management**: Pull, push, and sync custom MCP servers
- **Multi-Tool Config**: Automatic configuration for Claude, Bob IDE, and Copilot Chat
- **Project & Global**: Support for both project-level and global configurations
- **Auto Installation**: Automatically install dependencies when pulling servers
- **Version Control**: Track history and manage server versions
- **Authentication**: Secure API token-based authentication

### 👥 **Workspace Management**
Organize your MCP servers by workspace:
- **Multiple Workspaces**: Create separate environments for different projects
- **Team Collaboration**: Share custom servers within workspaces
- **Access Control**: Manage permissions and visibility
- **Server Library**: Centralized repository of custom servers

---

## 🚀 **Quick Start**

### **Prerequisites**
- **Node.js** 18 or later
- **MongoDB** (local or Atlas) for data persistence
- **Claude Desktop** / **Bob IDE** / **Copilot Chat** (optional, for AI integration)

### **1. Clone and Install**

```bash
# Clone the repository
git clone https://github.ibm.com/BPManagementTools/fusion-mcp-hub.git
cd fusion-mcp-hub

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your MongoDB connection string

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### **2. Install Fusion MCP CLI**

#### **Option A: Use npx (Recommended - No Installation Needed)**

```bash
# Run directly without installation (always uses latest version)
npx fusion-mcp-cli auth login
npx fusion-mcp-cli workspace list
npx fusion-mcp-cli server list

# Or create an alias for convenience
alias fmcp="npx fusion-mcp-cli"
fmcp --version
```

#### **Option B: Install Globally**

```bash
# Install globally from npm
npm install -g fusion-mcp-cli

# Verify installation
fmcp --version

# Authenticate with the hub
fmcp auth login

# List available workspaces
fmcp workspace list

# Use a workspace
fmcp workspace use <workspace-id>
```

**Note:** If you get permission errors on macOS/Linux, either:
- Use `npx fusion-mcp-cli` instead (no installation needed)
- Or configure npm to use your home directory: [npm docs](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally)

### **3. Create Your First Custom Server**

#### **Option A: Using the Web Interface**

```bash
# 1. Navigate to Custom Server Builder
open http://localhost:3000/custom-server

# 2. Select tools from available servers
#    - Browse by server or search by tool name
#    - Select the specific tools you need

# 3. Configure your server
#    - Server name: my-custom-server
#    - Description: My custom MCP server
#    - Transport: STDIO (recommended for Claude Desktop)

# 4. Download the server package
#    - Click "Generate Server Package"
#    - Extract the ZIP file

# 5. Install and configure
cd my-custom-server
npm install

# Add to Claude Desktop config:
# macOS: ~/Library/Application Support/Claude/claude_desktop_config.json
# Windows: %APPDATA%\Claude\claude_desktop_config.json
{
  "mcpServers": {
    "my-custom-server": {
      "command": "node",
      "args": ["/absolute/path/to/my-custom-server/index.js"]
    }
  }
}
```

#### **Option B: Using the CLI**

```bash
# 1. List available servers in your workspace
fmcp server list

# 2. Pull a server to your local machine
fmcp server pull <server-id> --install

# 3. Configure for your AI tool
fmcp config add <server-id>

# Choose your tool:
# - Claude Desktop
# - IBM Bob IDE
# - GitHub Copilot Chat
# - All of the above

# The CLI automatically adds configuration to all selected tools!

# 4. Edit and customize if needed
cd servers/<server-name>
# Make your changes

# 5. Push updates back to the hub
fmcp server push <server-id>
```

### **4. Validate Your Configuration**

```bash
# Navigate to any server builder or composition page
open http://localhost:3000/custom-server

# Upload your MCP configuration using one of three methods:

# Method 1: Click "Upload mcp.json" and browse for your file
# Method 2: Drag and drop your mcp.json file into the upload zone
# Method 3: Click "Paste JSON" and paste your configuration

# Review validation results:
# ✅ Green badges = Server is properly configured
# ❌ Red badges = Missing or incorrect configuration

# Copy configuration snippets for missing servers
# Update your mcp.json file
# Click "Recheck Configuration" to validate again
```

---

## 📦 **Available MCP Servers**

### **Salesforce Enterprise Servers**

| Server | Port | Tools | Description |
|--------|------|-------|-------------|
| **Salesforce Admin** | 3002 | 16 | Org management, users, permissions, profiles |
| **Salesforce DevOps** | 3003 | 10 | Deployment, packages, change sets, CI/CD |
| **Salesforce Developer** | 3004 | 10 | SOQL, Apex, objects, debugging, API testing |
| **Salesforce Business** | 3005 | 26 | Accounts, contacts, leads, opportunities, reports |

### **Specialized Integration Servers**

| Server | Port | Tools | Description |
|--------|------|-------|-------------|
| **Carbon Design System** | 3009 | 4 | Component library, design tokens, patterns |
| **Milvus Vector DB** | 3010 | 14 | Vector search, embeddings, RAG tools |
| **Atlassian** | 3011 | 27 | Jira, Confluence, sprint management |
| **Box Cloud Storage** | 3012 | 42 | File management, sharing, collaboration |

### **Legacy Servers**

| Server | Port | Tools | Description |
|--------|------|-------|-------------|
| **Original Salesforce** | 3001 | 59 | All-in-one Salesforce server (deprecated) |

**Total: 238+ tools across 9+ servers**

All servers support:
- ✅ STDIO transport (Claude Desktop, Bob IDE, Copilot Chat)
- ✅ HTTP transport (Web applications)
- ✅ WebSocket bridge mode
- ✅ Health check endpoints
- ✅ Detailed logging

---

## 💻 **Fusion MCP CLI Reference**

### **Authentication**

```bash
# Login to Fusion MCP Hub
fmcp auth login

# Check authentication status
fmcp auth status

# Logout
fmcp auth logout
```

### **Workspace Management**

```bash
# List all workspaces
fmcp workspace list

# Use a workspace
fmcp workspace use <workspace-id>

# Show current workspace
fmcp workspace current
```

### **Server Management**

```bash
# List servers in current workspace
fmcp server list

# Pull a server to local directory
fmcp server pull <server-id>

# Pull and auto-install dependencies
fmcp server pull <server-id> --install

# Push local changes back to hub
fmcp server push <server-id>

# Delete a server from workspace
fmcp server delete <server-id>
```

### **Configuration Management**

```bash
# Add server to AI tool configurations
fmcp config add <server-id>

# Available tools:
# - Claude Desktop (auto-detected)
# - IBM Bob IDE (auto-detected)
# - GitHub Copilot Chat (auto-detected)

# Remove server from configurations
fmcp config remove <server-id>

# List all configured servers
fmcp config list

# Validate configuration
fmcp config validate
```

### **CLI Features**

- ✅ **Auto-Detection**: Automatically finds and configures Claude, Bob IDE, and Copilot Chat
- ✅ **Backup Creation**: Creates backups before modifying configurations
- ✅ **Smart Merging**: Preserves existing configurations when adding new servers
- ✅ **Multi-Tool Support**: Configure multiple AI tools simultaneously
- ✅ **Project & Global**: Supports both project-level and global configurations
- ✅ **Dependency Installation**: Optional auto-install when pulling servers

---

## 🏗️ **Architecture**

### **Tech Stack**

- **Framework**: Next.js 15 with App Router and Turbopack
- **Styling**: Tailwind CSS 4 with custom design system
- **Animations**: Framer Motion
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Authentication**: NextAuth.js with MongoDB adapter
- **Database**: MongoDB for workspaces, servers, and user profiles
- **Type Safety**: Full TypeScript implementation
- **CLI**: Commander.js with TypeScript

### **MCP Protocol Support**

| Transport | Use Case | Benefits |
|-----------|----------|----------|
| **STDIO** | Claude Desktop, AI clients | Native MCP, process isolation |
| **HTTP** | Web apps, cloud deployment | REST APIs, easier debugging |
| **WebSocket** | Real-time communication | Live updates, bidirectional |

---

## 📂 **Project Structure**

```
fusion-mcp-hub/
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── page.tsx              # Home page
│   │   ├── custom-server/        # Custom Server Builder
│   │   ├── servers/[id]/         # Individual server pages
│   │   ├── workspaces/           # Workspace management
│   │   ├── api/                  # API routes
│   │   └── auth/                 # Authentication pages
│   ├── components/
│   │   ├── CustomServerCard.tsx  # Server card component
│   │   ├── custom-server/        # Builder components
│   │   ├── navigation.tsx        # Main navigation
│   │   └── ui/                   # Reusable UI components
│   ├── hooks/
│   │   ├── useServers.ts         # Server data hooks
│   │   ├── useCustomServers.ts   # Custom server hooks
│   │   └── useWorkspaceContext.ts
│   ├── lib/
│   │   ├── mongodb.ts            # Database connection
│   │   └── mcp-registry.ts       # Server registry
│   ├── data/
│   │   └── mcpServers.ts         # Server definitions
│   └── types/
│       └── index.ts              # TypeScript types
├── mcp-bridge-*.js               # WebSocket bridge servers
├── scripts/
│   └── validate-auth.js          # Auth validation
├── docs/
│   ├── AUTHENTICATION.md         # Auth setup guide
│   ├── LAPTOP-OPTIMIZATION.md    # UI optimization guide
│   └── CLI-FEATURE-PROGRESS.md   # CLI feature tracker
└── README.md
```

---

## 🔧 **Configuration**

### **Environment Variables**

Create a `.env.local` file:

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/fusion-mcp-hub
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fusion-mcp-hub

# Authentication
NEXTAUTH_SECRET=your-super-secret-key-min-32-chars
NEXTAUTH_URL=http://localhost:3000
# In production: https://your-domain.com

# API Configuration (for CLI authentication)
API_URL=http://localhost:3000
```

### **Database Setup**

```bash
# Option 1: Local MongoDB with Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Option 2: Install MongoDB locally
brew install mongodb-community  # macOS
# See MongoDB docs for other platforms

# Option 3: Use MongoDB Atlas
# Sign up at https://www.mongodb.com/cloud/atlas
# Create a cluster and get your connection string
```

---

## �� **Deployment**

### **Vercel (Recommended)**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Environment Variables:**
- `MONGODB_URI`: MongoDB connection string
- `NEXTAUTH_SECRET`: Secret for NextAuth.js
- `NEXTAUTH_URL`: Your production URL

### **Docker**

```bash
# Build image
docker build -t fusion-mcp-hub .

# Run container
docker run -p 3000:3000 \
  -e MONGODB_URI="your_connection_string" \
  -e NEXTAUTH_SECRET="your_secret" \
  fusion-mcp-hub
```

---

## 🧪 **Testing**

### **Web Interface Testing**

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Navigate to Custom Server Builder**:
   ```bash
   open http://localhost:3000/custom-server
   ```

3. **Create a test server**:
   - Select a few tools
   - Download the package
   - Extract and test locally

### **CLI Testing**

```bash
# Test authentication
fmcp auth login

# Test server listing
fmcp server list

# Test server pull
fmcp server pull <test-server-id> --install

# Test configuration
fmcp config add <test-server-id>
```

### **Configuration Validation Testing**

1. Navigate to any builder page
2. Upload a test `mcp.json` file
3. Verify validation results
4. Test all three input methods (upload, drag-drop, paste)

---

## 🐛 **Troubleshooting**

### **Connection Issues**

**Problem**: Cannot connect to MCP server

```bash
# Check if server is running
ps aux | grep mcp-bridge

# Verify environment variables
echo $MONGODB_URI
```

**Solution**: Ensure MongoDB is running and connection string is correct

### **CLI Authentication Issues**

**Problem**: "Unauthorized" errors with CLI

```bash
# Clear stored credentials
rm ~/.fusion-mcp-cli/config.json

# Login again
fmcp auth login
```

### **Configuration Validation Issues**

**Problem**: Configuration keeps failing

- Ensure JSON format is valid
- Verify server IDs match exactly
- Check that paths are absolute (not relative)
- Clear browser session storage and retry

### **Build Issues**

```bash
# Clean and reinstall
rm -rf node_modules .next
npm install
npm run build
```

---

## 📚 **Documentation**

- 📖 **[Authentication Guide](./docs/AUTHENTICATION.md)** - Setup NextAuth.js and user management
- 🎨 **[Laptop Optimization](./docs/LAPTOP-OPTIMIZATION.md)** - UI optimization for laptop screens
- 🔧 **[CLI Feature Progress](./docs/CLI-FEATURE-PROGRESS.md)** - CLI development roadmap

---

## 🤝 **Contributing**

We welcome contributions!

### **Ways to Contribute**

- 🐛 **Bug Reports**: Found a bug? Open an issue
- 💡 **Feature Requests**: Have an idea? Share it
- 🔧 **Code Contributions**: Submit PRs for fixes or features
- 📖 **Documentation**: Improve guides and examples
- 🧪 **Testing**: Add tests and improve coverage

### **Development Setup**

```bash
# Fork and clone
git clone https://github.ibm.com/your-username/fusion-mcp-hub.git
cd fusion-mcp-hub

# Create feature branch
git checkout -b feature/your-feature

# Make changes and test
npm run dev
npm run lint

# Commit and push
git commit -m "feat: your feature"
git push origin feature/your-feature
```

---

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 **Acknowledgments**

- **Anthropic** for the Model Context Protocol specification
- **Vercel** for Next.js and hosting platform
- **MongoDB** for database solutions
- **Radix UI** for accessible components
- **Tailwind CSS** for the styling system

---

## 📞 **Support**

- 💬 **Discussions**: [GitHub Discussions](https://github.ibm.com/BPManagementTools/fusion-mcp-hub/discussions)
- 🐛 **Issues**: [GitHub Issues](https://github.ibm.com/BPManagementTools/fusion-mcp-hub/issues)
- 📚 **Documentation**: [docs/](./docs/)

---

**Built with ❤️ for the AI development community**

**Star ⭐ this repo if you find it useful!**
