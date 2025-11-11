# Fusion MCP Hub

**The Universal Platform for Model Context Protocol (MCP) Server Management**

Create lean, custom MCP servers by selecting only the tools you need from 300+ available tools across 16+ servers. **Solve the token bloat problem**: Stop flooding LLM context with 40+ unnecessary tools that increase costs and cause hallucinations.

Discover, test, compose, and deploy purpose-built MCP servers for your exact workflow—manually or with AI-powered recommendations. Seamlessly integrate with Claude Desktop, Bob IDE, Copilot Chat, and any MCP-compatible client.

🚀 **Live Instances**:
- **Public**: [https://fusion-mcp-hub.vercel.app](https://fusion-mcp-hub.vercel.app)
- **IBM Internal**: https://fusion-mcp-prod.isc-code-connect.dal.app.cirrus.ibm.com

---

## 🌟 Key Features

### 🔧 Custom Server Composition
**Solve the Token Bloat Problem**: Create lean, purpose-built MCP servers with only the tools you need.

**The Problem**: Full MCP servers expose 20-50+ tools, flooding LLM context with unnecessary information. This increases costs, causes hallucinations, and reduces accuracy.

**The Solution**: Compose custom servers by selecting specific tools from multiple servers:
- **Manual Selection**: Browse 300+ tools across 16+ servers and cherry-pick exactly what you need
- **AI-Powered Recommendations**: Describe your workflow in plain English, get intelligent tool suggestions
- **Visual Workflow Builder**: See server dependencies and tool relationships organized by source
- **One-Click Download**: Export as a complete, production-ready NPM package
- **CLI Integration**: Install and configure custom servers directly via `fusion-mcp-cli`

**Example**: Need Jira + GitHub? Don't load 40+ tools from both servers. Compose a custom server with just:
- `jira_get_issue`, `jira_search_issues` (2 tools from Atlassian server)
- `github_create_pull_request`, `github_list_commits` (2 tools from GitHub server)

Result: **4 focused tools** instead of 40+ unnecessary ones = lower costs, better accuracy.

### 🎨 Smart Composition (AI-Powered Mode)
Accelerate custom server creation with intelligent recommendations:
- **Natural Language Intent**: Describe your workflow in plain English
- **Hybrid Search**: Vector embeddings + keyword matching for intelligent tool discovery
- **Multi-Factor Scoring**: Intent alignment, pattern matching, and semantic similarity
- **Confidence Scores**: See reasoning behind each recommendation with transparency

### 🎮 Interactive Playground
Test MCP servers and AI agents in real-time:
- **Multi-Model Support**: OpenAI (GPT-4, GPT-3.5), Anthropic (Claude 3.5 Sonnet), IBM Watsonx
- **Three Execution Modes**:
  - **Browser Mode**: Direct browser-to-server connections (HTTP/WebSocket)
  - **Proxy Mode**: Connect to local stdio servers via WebSocket proxy
  - **Proxy Agent Mode**: Run LangGraph ReAct agents on proxy with synchronous tool execution
- **Real-Time Streaming**: See agent reasoning, tool calls, and results as they happen
- **Server Management**: Add, configure, and test multiple servers simultaneously

### 🔍 Configuration Validator
Validate MCP configurations before deployment:
- **Multiple Input Methods**: Upload file, drag-and-drop, or paste JSON
- **Real-Time Validation**: Instant feedback on configuration issues
- **Smart Detection**: Identify missing or misconfigured servers
- **Auto-Fix Suggestions**: Ready-to-use config snippets
- **Multi-Client Support**: Claude Desktop, Bob IDE, and Copilot Chat configurations

### 📦 Server Gallery
Explore the complete MCP ecosystem:
- **16+ Pre-Built Servers**: Specialized servers for different use cases
- **300+ Tools**: Comprehensive tool library across all categories
- **Category Filtering**: Browse by Development, Business, Data, AI, and more
- **Detailed Documentation**: Complete guides for each server and tool

### 👥 Workspace Management
Organize your work by project or team:
- **Multiple Workspaces**: Separate environments for different projects
- **Custom Server Storage**: Store your composed servers in workspaces
- **Team Collaboration**: Share configurations and servers with team members
- **CLI Integration**: Pull/push servers via command-line tools

---

## 🛠️ Platform Components

### 1. Web Application (This Repository)
The main hub interface built with Next.js 15, TypeScript, and Tailwind CSS.

**Tech Stack**:
- Next.js 15.5.6 with App Router
- TypeScript 5
- Tailwind CSS v4 with shadcn/ui
- MongoDB for server metadata
- LanceDB + Xenova Transformers for semantic search
- LangChain + LangGraph for agent orchestration

### 2. Fusion MCP CLI
Command-line interface for managing servers from your terminal.

**NPM Package**: [`fusion-mcp-cli`](https://www.npmjs.com/package/fusion-mcp-cli)

**Features**:
- Pull/push custom servers to/from workspaces
- Auto-configure Claude Desktop, Bob IDE, and Copilot Chat
- Install community servers from the hub
- Manage project-level and global configurations

**Quick Start**:
```bash
# No installation needed
npx fusion-mcp-cli auth login -u https://fusion-mcp-hub.vercel.app
npx fusion-mcp-cli server pull my-custom-server
```

### 3. Fusion MCP Proxy
WebSocket proxy for testing local stdio MCP servers from the web playground.

**NPM Package**: [`fusion-mcp-proxy`](https://www.npmjs.com/package/fusion-mcp-proxy)

**Features**:
- Bridge browser clients to local stdio servers
- Run AI agents with direct MCP server access (eliminates timing issues)
- Auto-detect mcp.json from Claude, Bob, or Copilot
- Real-time streaming of agent execution

**Quick Start**:
```bash
npm install -g fusion-mcp-proxy
fmcp-proxy start
# Use in playground with "Proxy Agent" mode
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: 18.x or higher
- **MongoDB**: 4.x or higher (local or Atlas)
- **API Keys** (optional, for AI features):
  - OpenAI API key
  - Anthropic API key
  - IBM Watsonx credentials

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/KirtiJha/fusion-mcp-hub.git
   cd fusion-mcp-hub
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp .env.production.example .env.local
   ```

   Configure in `.env.local`:
   ```env
   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/mcp-hub
   MONGODB_DB_NAME=mcp-hub

   # NextAuth (generate with: openssl rand -base64 32)
   NEXTAUTH_SECRET=your-secret-key-here
   NEXTAUTH_URL=http://localhost:3000

   # AI Provider API Keys (optional)
   OPENAI_API_KEY=sk-...
   ANTHROPIC_API_KEY=sk-ant-...
   WATSONX_API_KEY=your-watsonx-key
   WATSONX_PROJECT_ID=your-project-id
   ```

4. **Start development server**:
   ```bash
   npm run dev
   ```

5. **Open browser**: http://localhost:3000

---

## 💡 Core Features

### Custom Server Creation

**Manual Composition Workflow**:

1. **Browse the Server Gallery**:
   - Explore 16+ MCP servers across different categories
   - Filter by Development, Business, Data, AI, and more
   - View detailed tool documentation for each server

2. **Select Tools**:
   - Click individual tools from multiple servers
   - Build your custom tool collection
   - See real-time preview of selected tools organized by source server

3. **Download & Deploy**:
   - Export as production-ready NPM package
   - Install locally: `npm install ./my-custom-server.tgz`
   - Configure with: `npx fusion-mcp-cli server install my-custom-server`
   - Use in Claude Desktop, Bob IDE, or any MCP client

**Smart Composition Workflow (AI-Powered)**:

1. **Describe Your Intent**:
   ```
   "I need to analyze Jira issues, fetch related Confluence pages,
   and generate a summary report"
   ```

2. **AI Analysis**:
   - Breaks down intent into tasks (fetch, analyze, generate)
   - Identifies required actions (query, read, write)
   - Extracts keywords and entities

3. **Hybrid Search**:
   - Vector search using Xenova Transformers embeddings
   - Full-text search (BM25) for keyword matching
   - Reciprocal Rank Fusion (RRF) for result reranking

4. **Multi-Factor Scoring**:
   - Intent alignment: Semantic similarity to task description
   - Pattern matching: Common workflow patterns
   - Tool compatibility: Task-specific capabilities
   - Confidence scoring: Aggregate score with transparency

5. **Visual Workflow**:
   - See recommended tools organized by server
   - Review confidence scores and reasoning
   - Customize tool selection
   - Download production-ready configuration

### Playground Execution Modes

#### Browser Mode
- Connect to deployed HTTP/WebSocket MCP servers
- Best for: Testing remote/production servers
- Limitations: Can't access local stdio servers

#### Proxy Mode
- Connect to proxy, proxy spawns local stdio servers
- Best for: Testing local development servers
- Limitations: Async tool execution may cause agent issues

#### Proxy Agent Mode (Recommended)
- Entire agent runs on proxy with direct server access
- Synchronous tool execution eliminates timing issues
- Best for: Reliable agent testing with local servers
- Features: Streams agent reasoning and tool results in real-time

---

## 🏗️ Architecture

### Project Structure

```
fusion-mcp-hub/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── api/                  # API routes
│   │   │   ├── composition/      # Smart composition endpoints
│   │   │   ├── vector-search/    # Vector search & reindex
│   │   │   ├── playground/       # Playground agent execution
│   │   │   └── auth/             # Authentication
│   │   ├── composition/          # Composition page
│   │   ├── playground/           # Interactive playground
│   │   ├── servers/              # Server gallery
│   │   └── validate/             # Configuration validator
│   ├── components/               # React components
│   │   ├── composition/          # Composition UI
│   │   ├── playground/           # Playground UI
│   │   └── ui/                   # shadcn/ui components
│   ├── lib/                      # Utilities and services
│   ├── services/                 # Business logic
│   │   ├── workflowAnalysisService.ts    # Intent analysis
│   │   ├── vectorSearchService.ts        # Vector search
│   │   └── toolCompatibilityService.ts   # Pattern matching
│   └── types/                    # TypeScript types
├── bridges/                      # MCP WebSocket bridge scripts
├── scripts/
│   └── deployment/               # Deployment utilities
├── public/                       # Static assets
└── docs/                         # Documentation
```

### Tech Stack

**Frontend**: Next.js 15.5.6, TypeScript 5, Tailwind CSS v4, shadcn/ui, Framer Motion

**Backend**: Next.js API Routes, MongoDB, LanceDB, Redis (optional)

**AI/ML**: LangChain, LangGraph, Xenova Transformers, OpenAI/Anthropic/Watsonx models

**Real-Time**: WebSocket, Server-Sent Events (SSE), Proxy server for stdio bridges

---

## 🛠️ Development

### Local Development

```bash
# Install dependencies
npm install

# Start dev server with hot reload
npm run dev

# Run linter
npm run lint

# Build for production
npm run build

# Start production server
npm start
```

### Vector Search

Vector search auto-indexes on first request in serverless environments:

```bash
# Trigger reindex
curl -X POST http://localhost:3000/api/vector-search/reindex

# Check index stats
curl http://localhost:3000/api/vector-search
```

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import repository in Vercel
3. Configure environment variables from `.env.production.example`
4. Deploy!

### Serverless Considerations

- **MongoDB**: Use MongoDB Atlas (required for serverless)
- **Vector Search**: LanceDB uses ephemeral `/tmp` storage, auto-reindexes on cold starts
- **Function Size**: Routes using LanceDB may exceed 250MB limit (see `next.config.ts` for optimizations)

---

## 📖 Documentation

- [Advanced Recommendation System](./ADVANCED_RECOMMENDATION_SYSTEM.md) - Deep dive into AI-powered recommendations
- [Vercel Deployment Guide](./VERCEL_DEPLOYMENT.md) - Troubleshooting and optimization

---

## 🗺️ Roadmap

### Q1 2025
- ✅ Smart Composition with hybrid search
- ✅ Interactive Playground with proxy integration
- ✅ Configuration validation
- ✅ CLI and Proxy tools
- ✅ Workspace management

### Q2 2025
- [ ] Explainable AI - show reasoning for recommendations
- [ ] Feedback system - improve recommendations over time
- [ ] Server templates - pre-built compositions
- [ ] Marketplace - community-contributed servers

### Q3 2025
- [ ] Team collaboration features
- [ ] Role-based access control
- [ ] Server versioning and rollback
- [ ] Enterprise deployment options

---

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines before submitting PRs.

### Code Style

- TypeScript with strict mode
- Prettier with 2-space indents
- ESLint with Next.js rules
- Functional components with hooks

---

## 📝 License

This project is licensed under the MIT License.

---

## 🙏 Acknowledgments

- **Anthropic** for the Model Context Protocol specification
- **LangChain** and **LangGraph** for agent orchestration
- **Vercel** for hosting platform
- **MongoDB** for database services
- The open-source community for MCP server implementations

---

**Built with ❤️ by the Fusion MCP Team**
