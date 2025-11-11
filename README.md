# Fusion MCP Hub

<div align="center">

[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen?style=for-the-badge)](https://fusion-mcp-hub.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge)](./CONTRIBUTING.md)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)

**Companion Tools:**

[![NPM - CLI](https://img.shields.io/badge/NPM-fusion--mcp--cli-CB3837?style=for-the-badge&logo=npm)](https://www.npmjs.com/package/fusion-mcp-cli)
[![NPM - Proxy](https://img.shields.io/badge/NPM-fusion--mcp--proxy-CB3837?style=for-the-badge&logo=npm)](https://www.npmjs.com/package/fusion-mcp-proxy)

</div>

---

## 🎯 The Problem

You install an MCP server for GitHub. Great! But wait—it comes with **50+ tools**. You only need 3.

Now your LLM's system prompt is bloated with 47 unnecessary tool descriptions. **Result?**
- 💸 Higher API costs (tokens aren't free)
- 🤯 More hallucinations (too many options confuse the model)
- 🐌 Slower responses (processing overhead)
- 😤 Worse accuracy (signal lost in noise)

**Every. Single. Request.**

## ✨ The Solution

**Fusion MCP Hub** lets you build custom MCP servers with *only* the tools you actually need.

Browse 300+ tools across 16+ servers. Click the ones you want. Download a lean, production-ready package. Done.

Need Jira issue tracking + GitHub PRs? Take 2 tools from Atlassian, 2 from GitHub. **4 tools instead of 60+.** Your LLM will thank you.

Want AI recommendations? Describe your workflow in plain English—we'll suggest the perfect tool combo using semantic search and multi-factor scoring.

**🚀 Try it live**: [fusion-mcp-hub.vercel.app](https://fusion-mcp-hub.vercel.app)

---

## 🛠️ Complete Toolchain

Fusion MCP Hub is a **full ecosystem** for managing MCP servers:

### 🌐 Web Hub (This Repository)
The main platform for discovering, composing, and testing MCP servers.
- Browse 300+ tools across 16+ servers
- Create custom server compositions
- Test with AI agents in real-time
- Validate configurations before deployment

### 📦 [Fusion MCP CLI](https://www.npmjs.com/package/fusion-mcp-cli)
Command-line tool for installing and managing custom servers locally.

```bash
# Install globally
npm install -g fusion-mcp-cli

# Login to your workspace
npx fusion-mcp-cli auth login -u https://fusion-mcp-hub.vercel.app

# Pull a custom server from the hub
npx fusion-mcp-cli server pull my-custom-server

# Auto-configure Claude Desktop / Bob IDE / Copilot Chat
npx fusion-mcp-cli config set --client claude

# Install community servers from the hub
npx fusion-mcp-cli server install github-server
```

**Key Features:**
- 🔄 Pull/push custom servers to/from workspaces
- ⚙️ Auto-configure Claude Desktop, Bob IDE, Copilot Chat
- 📦 Install pre-built servers from the gallery
- 🔧 Manage project-level and global configurations

### 🔌 [Fusion MCP Proxy](https://www.npmjs.com/package/fusion-mcp-proxy)
WebSocket proxy for testing local stdio MCP servers from the web playground.

```bash
# Install globally
npm install -g fusion-mcp-proxy

# Start proxy (auto-detects your mcp.json from Claude/Bob/Copilot)
fmcp-proxy start

# Or specify a custom config
fmcp-proxy start --config ./my-mcp-config.json
```

**Key Features:**
- 🌉 Bridge browser clients to local stdio servers
- 🤖 Run AI agents with direct MCP server access (eliminates timing issues)
- 🔍 Auto-detect mcp.json from Claude, Bob, or Copilot
- 📡 Real-time streaming of agent execution

**Use Cases:**
- Test local stdio servers in the web playground
- Run ReAct agents that need synchronous tool execution
- Debug MCP servers during development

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

## 🚀 Getting Started

### Tech Stack

**Web Application:**
- Next.js 15.5.6 with App Router
- TypeScript 5
- Tailwind CSS v4 with shadcn/ui
- MongoDB for server metadata
- LanceDB + Xenova Transformers for semantic search
- LangChain + LangGraph for agent orchestration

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

## 🤝 Contributing

We welcome contributions! Whether you're fixing bugs, adding features, or improving documentation, your help is appreciated.

Please read our [Contributing Guide](CONTRIBUTING.md) to get started.

### Quick Start
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and commit: `git commit -m 'feat: add amazing feature'`
4. Push to your fork: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript and React best practices
- Write meaningful commit messages ([Conventional Commits](https://www.conventionalcommits.org/))
- Add tests for new features
- Update documentation as needed

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📜 Code of Conduct

We are committed to providing a welcoming and inclusive experience for everyone. Please read our [Code of Conduct](CODE_OF_CONDUCT.md).

---

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/), [TypeScript](https://www.typescriptlang.org/), and [Tailwind CSS](https://tailwindcss.com/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Vector search powered by [LanceDB](https://lancedb.com/) and [Xenova Transformers](https://huggingface.co/docs/transformers.js)
- Agent orchestration with [LangChain](https://js.langchain.com/) and [LangGraph](https://langchain-ai.github.io/langgraphjs/)
- Inspired by the amazing [Model Context Protocol](https://modelcontextprotocol.io/) community

---

## 💬 Community & Support

- 🐛 **Bug Reports**: [Open an issue](https://github.com/KirtiJha/fusion-mcp-hub/issues)
- 💡 **Feature Requests**: [Start a discussion](https://github.com/KirtiJha/fusion-mcp-hub/discussions)
- 📧 **Contact**: Open an issue for any questions

---

<div align="center">

**Built with ❤️ by the MCP community**

[⭐ Star on GitHub](https://github.com/KirtiJha/fusion-mcp-hub) · [🚀 Try Live Demo](https://fusion-mcp-hub.vercel.app) · [📖 Read the Docs](https://github.com/KirtiJha/fusion-mcp-hub#readme)

</div>
