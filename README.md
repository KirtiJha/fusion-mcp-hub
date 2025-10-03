# Fusion MCP Hub

**The Universal Model Context Protocol Platform for AI-Powered Development**

Transform your development workflow with a comprehensive MCP hub that unifies AI agents, enterprise tools, and custom integrations. Build, deploy, and manage MCP servers with intelligent composition, smart configuration validation, and seamless Claude Desktop integration.

## ✨ **What's New**

- **🎯 Smart Composition Engine**: AI-powered workflow analysis and server composition with natural language intent capture
- **🔍 MCP Configuration Validation**: Intelligent validation with drag-and-drop, file upload, and paste JSON support
- **🤖 AI Assistant Integration**: Generate complete MCP server packages from natural language descriptions
- **👥 User Profiles & Templates**: Save and reuse server configurations and workflow templates
- **🎨 Enhanced UX**: Modern drag-and-drop interface with multi-input methods for configuration files

## 🌟 **Core Features**

### 🧠 **Smart Composition Engine**

The intelligent workflow builder that understands your needs:

- **Natural Language Intent**: Describe what you want to build in plain English
- **AI-Powered Analysis**: Automatically analyzes requirements and recommends optimal server combinations
- **Tool Recommendations**: Intelligent suggestions based on workflow patterns and best practices
- **Workflow Templates**: Pre-built templates for common scenarios (CRM operations, data analysis, content management)
- **Visual Builder**: Drag-and-drop interface for server selection and configuration
- **Real-time Preview**: See your workflow composition before generating

### 🔧 **Custom Server Builder**

Create personalized MCP servers in minutes:

- **Tool Selection**: Pick and choose from 238+ available tools across multiple servers
- **Dual Transport**: Generated servers support both STDIO and HTTP protocols
- **Production Ready**: Includes health checks, monitoring, and error handling
- **VS Code Integration**: Auto-generated configuration files for immediate use
- **Comprehensive Documentation**: Each server comes with setup guides and API docs
- **Package Download**: One-click download of complete, deployable server packages

### 🔍 **MCP Configuration Validation**

Ensure your servers are properly configured before deployment:

- **Multiple Input Methods**:
  - 📁 **File Upload**: Click to browse and upload your `mcp.json`
  - 🎯 **Drag & Drop**: Drag your config file directly into the interface
  - 📋 **Paste JSON**: Paste configuration directly from clipboard
- **Client-Side Validation**: Works in local development and production deployment
- **SessionStorage Caching**: Remembers your configuration during the session
- **Smart Detection**: Automatically detects missing or misconfigured servers
- **Configuration Snippets**: Provides ready-to-use config snippets for missing servers
- **Setup Instructions**: Server-specific setup guides with documentation links
- **One-Click Copy**: Copy individual or all configuration snippets
- **Recheck Functionality**: Validate after making configuration changes

### 🚀 **AI Assistant Mode**

Generate complete server packages from natural language:

- **Conversational Interface**: Describe your needs in plain English
- **Intent Analysis**: AI understands context, technologies, and requirements
- **Automatic Server Selection**: Recommends optimal server combinations
- **Workflow Generation**: Creates complete, deployable workflow packages
- **Validation Integration**: Ensures all servers are configured before generation
- **Download & Deploy**: Get a ready-to-use server package instantly

### 👥 **User Management & Profiles**

- **Authentication**: Secure login with NextAuth.js
- **User Profiles**: Save and manage multiple configuration profiles
- **Workflow Templates**: Create and reuse custom workflow templates
- **Server Configurations**: Store frequently used server combinations
- **MongoDB Integration**: Persistent storage for profiles and configurations

### 🔧 **Built-in Server Ecosystem**

9+ pre-built specialized servers with 238+ tools:

| Category             | Servers   | Tools     | Examples                                     |
| -------------------- | --------- | --------- | -------------------------------------------- |
| **Enterprise CRM**   | 5 servers | 151 tools | Salesforce APIs, Business Operations, DevOps |
| **Design Systems**   | 1 server  | 4 tools   | IBM Carbon Design System                     |
| **Vector Databases** | 1 server  | 14 tools  | Milvus, AI/ML Workflows                      |
| **Collaboration**    | 1 server  | 27 tools  | Atlassian (Jira, Confluence)                 |
| **Cloud Storage**    | 1 server  | 42 tools  | Box, File Management                         |
| **Custom Servers**   | Unlimited | Custom    | Your own integrations                        |

### 🎯 **Additional Capabilities**

- **🔌 Plug & Play**: Connect any MCP-compatible server
- **🌐 Multi-Protocol**: HTTP REST APIs + WebSocket/STDIO bridges
- **☁️ Cloud Native**: Built for Vercel, AWS, Azure, IBM Cloud deployment
- **🔒 Enterprise Security**: OAuth, API keys, role-based access
- **📊 Real-time Testing**: Test tools directly in the browser
- **🎨 Modern UI**: Built with Next.js 15, Tailwind CSS, and Framer Motion

## 🚀 **Quick Start**

### Prerequisites

- **Node.js** 18 or later
- **MongoDB** (local or Atlas) for user profiles and configurations
- **Claude Desktop** (optional, for AI assistant integration)

### 1. **Initial Setup**

```bash
# Clone the repository
git clone https://github.ibm.com/BPManagementTools/fusion-mcp-hub.git
cd fusion-mcp-hub

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your MongoDB connection string and other credentials

# Seed the database (optional, creates sample data)
npm run seed

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. **Smart Composition Workflow** (Recommended)

Use the AI-powered composition engine to create custom workflows:

```bash
# Navigate to Smart Composition
open http://localhost:3000/composition

# Option A: Use AI Assistant Mode
# 1. Click "AI Assistant" tab
# 2. Describe your workflow in natural language
# 3. Review AI recommendations
# 4. Upload/paste your mcp.json for validation
# 5. Generate and download your server package

# Option B: Use Visual Builder
# 1. Select from workflow templates (CRM, Data Analysis, etc.)
# 2. Add/remove servers as needed
# 3. Upload your mcp.json configuration
# 4. Validate all servers are configured
# 5. Generate your custom workflow package
```

### 3. **Custom Server Builder**

Create standalone MCP servers with selected tools:

```bash
# Navigate to Custom Server Builder
open http://localhost:3000/custom-server

# 1. Browse available servers and their tools
# 2. Select specific tools you need
# 3. Configure server name, port, and settings
# 4. Choose transport mode (STDIO/HTTP)
# 5. Download your custom server package
# 6. Deploy locally or to the cloud
```

### 4. **MCP Configuration Validation**

Before generating any server package:

1. **Upload Configuration** (one of three methods):

   - Click "Upload mcp.json" and browse for your file
   - Drag and drop your `mcp.json` file into the upload zone
   - Paste your JSON configuration directly

2. **Review Validation Results**:

   - ✅ Green badges show configured servers
   - ❌ Red badges indicate missing configurations
   - Copy configuration snippets for missing servers

3. **Configure Missing Servers**:

   - Follow setup instructions for each missing server
   - Add configuration snippets to your `mcp.json`
   - Click "Recheck Configuration" to validate

4. **Generate Package**:
   - Once all servers show green, click "Continue with Generation"
   - Download your complete, validated server package

### 5. **Claude Desktop Integration**

After generating a server package:

```bash
# 1. Extract the downloaded package
unzip my-workflow-server.zip
cd my-workflow-server

# 2. Install dependencies
npm install

# 3. Add to Claude Desktop config
# macOS: ~/Library/Application Support/Claude/claude_desktop_config.json
# Windows: %APPDATA%\Claude\claude_desktop_config.json

# For STDIO mode (recommended):
{
  "mcpServers": {
    "my-workflow": {
      "command": "node",
      "args": ["/absolute/path/to/my-workflow-server/index.js"]
    }
  }
}

# For HTTP mode:
{
  "mcpServers": {
    "my-workflow": {
      "command": "node",
      "args": ["/absolute/path/to/my-workflow-server/http-server.js"],
      "env": {
        "PORT": "3100"
      }
    }
  }
}

# 4. Restart Claude Desktop
# Your custom server is now available!
```

## 🏗️ **Architecture & Technology**

### **Tech Stack**

- **Framework**: Next.js 15 with App Router and Turbopack
- **Styling**: Tailwind CSS 4 with custom design system
- **Animations**: Framer Motion for smooth transitions
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Authentication**: NextAuth.js with MongoDB adapter
- **Database**: MongoDB for user profiles, workflows, and configurations
- **AI Integration**: IBM WatsonX AI for workflow analysis
- **Type Safety**: Full TypeScript implementation
- **State Management**: React hooks with client-side caching

### **MCP Protocol Support**

**Dual Transport Architecture:**

| Transport     | Use Case                         | Benefits                                     |
| ------------- | -------------------------------- | -------------------------------------------- |
| **STDIO**     | Claude Desktop, local AI clients | Native MCP protocol, process-based isolation |
| **HTTP**      | Web apps, cloud deployment       | REST APIs, easier debugging, scalable        |
| **WebSocket** | Real-time communication          | Live updates, bidirectional streaming        |

### **Key Architecture Patterns**

- **Client-Side Validation**: Configuration validation runs in the browser (works in dev and production)
- **SessionStorage Caching**: Temporary storage of user configurations during session
- **Server Actions**: Next.js server actions for secure database operations
- **Component Composition**: Modular, reusable React components
- **Type-Safe APIs**: Zod schemas for runtime validation
- **Progressive Enhancement**: Works without JavaScript for core features

## 📂 **Project Structure**

```
fusion-mcp-hub/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── page.tsx                  # Home page with server gallery
│   │   ├── composition/              # Smart Composition Engine
│   │   │   └── page.tsx             # AI-powered workflow builder
│   │   ├── custom-server/            # Custom Server Builder
│   │   │   └── page.tsx             # Visual tool selection interface
│   │   ├── admin/                    # Admin dashboard
│   │   ├── auth/                     # Authentication pages
│   │   ├── api/                      # API routes
│   │   │   ├── custom-servers/      # Custom server CRUD
│   │   │   ├── workflow-servers/    # Workflow management
│   │   │   ├── profiles/            # User profile management
│   │   │   └── mcp/                 # MCP server operations
│   │   └── servers/[id]/            # Individual server pages
│   │       └── page.tsx
│   ├── components/
│   │   ├── composition/              # Smart Composition components
│   │   │   ├── IntentCapture.tsx    # AI intent input
│   │   │   ├── WorkflowAnalysisResults.tsx
│   │   │   ├── ServerSelection.tsx   # Visual server picker
│   │   │   ├── ServerConfigurationModal.tsx  # Validation UI
│   │   │   ├── WorkflowTemplateCard.tsx
│   │   │   └── WorkflowPreview.tsx
│   │   ├── ui/                       # Reusable UI components (Radix)
│   │   ├── navigation.tsx            # Main navigation
│   │   ├── Hero.tsx                  # Landing page hero
│   │   └── MCPServerCard.tsx         # Server display card
│   ├── lib/
│   │   ├── mcp-client-checker.ts    # Client-side config validation
│   │   ├── mcp-registry.ts          # Server registry
│   │   └── mongodb.ts               # Database connection
│   ├── hooks/
│   │   ├── useComposition.ts        # Composition state management
│   │   ├── useServers.ts            # Server data hooks
│   │   └── useCustomServers.ts      # Custom server hooks
│   ├── services/
│   │   ├── workflowAnalysisService.ts  # AI workflow analysis
│   │   ├── serverGenerationService.ts  # Server package generation
│   │   └── toolService.ts           # Tool management
│   ├── data/
│   │   └── mcpServers.ts            # Server definitions and metadata
│   └── types/
│       └── composition.ts            # TypeScript types
├── scripts/
│   ├── seed-database.ts             # Database seeding
│   └── validate-auth.js             # Auth validation
├── docs/
│   └── AUTHENTICATION.md            # Auth setup guide
├── mcp-bridge-*.js                  # WebSocket bridge servers
├── package.json
└── README.md
```

## 🌐 **Deployment**

### **Vercel (Recommended for Production)**

```bash
# Install Vercel CLI
npm i -g vercel

# Build and deploy
npm run build
vercel --prod
```

**Environment Variables to Set in Vercel:**

- `MONGODB_URI`: Your MongoDB connection string
- `NEXTAUTH_SECRET`: Secret for NextAuth.js
- `NEXTAUTH_URL`: Your production URL
- `WATSONX_API_KEY`: IBM WatsonX API key (for AI features)
- `WATSONX_PROJECT_ID`: Your WatsonX project ID

### **Cloud Platforms**

Deploy to any platform that supports Next.js:

| Platform      | Configuration                    | Best For                |
| ------------- | -------------------------------- | ----------------------- |
| **Vercel**    | Zero-config, automatic           | Production deployments  |
| **AWS**       | ECS, Lambda, EC2                 | Enterprise at scale     |
| **Azure**     | App Service, Container Instances | Microsoft ecosystem     |
| **IBM Cloud** | Code Engine, Cloud Foundry       | IBM enterprise          |
| **Docker**    | Container deployment             | Any cloud or on-premise |

### **Docker Deployment**

```dockerfile
# Dockerfile (included)
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# Build and run with Docker
docker build -t fusion-mcp-hub .
docker run -p 3000:3000 \
  -e MONGODB_URI="your_connection_string" \
  -e NEXTAUTH_SECRET="your_secret" \
  fusion-mcp-hub
```

### **Kubernetes Deployment**

```yaml
# k8s-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: fusion-mcp-hub
spec:
  replicas: 3
  selector:
    matchLabels:
      app: fusion-mcp-hub
  template:
    metadata:
      labels:
        app: fusion-mcp-hub
    spec:
      containers:
        - name: fusion-mcp-hub
          image: fusion-mcp-hub:latest
          ports:
            - containerPort: 3000
          env:
            - name: MONGODB_URI
              valueFrom:
                secretKeyRef:
                  name: fusion-secrets
                  key: mongodb-uri
---
apiVersion: v1
kind: Service
metadata:
  name: fusion-mcp-hub
spec:
  selector:
    app: fusion-mcp-hub
  ports:
    - port: 80
      targetPort: 3000
  type: LoadBalancer
```

## � **Usage Examples**

### **Example 1: Create a Salesforce Development Workflow**

```bash
# 1. Navigate to Smart Composition
open http://localhost:3000/composition

# 2. Use AI Assistant
# Type: "I need a workflow for Salesforce development with SOQL queries,
#       Apex debugging, and metadata deployment"

# 3. AI recommends:
#    - Salesforce Developer MCP Server (SOQL, Apex tools)
#    - Salesforce DevOps MCP Server (deployment tools)

# 4. Upload your mcp.json to validate server configurations

# 5. Review missing configurations and add them to your mcp.json

# 6. Click "Generate Server Package"

# 7. Download salesforce-dev-workflow.zip

# 8. Extract and add to Claude Desktop config
```

### **Example 2: Build a Custom Content Management Server**

```bash
# 1. Navigate to Custom Server Builder
open http://localhost:3000/custom-server

# 2. Select tools from multiple sources:
#    From Box Server:
#    - box_upload_file
#    - box_search
#    - box_get_file_info
#
#    From Atlassian Server:
#    - confluence_create_page
#    - confluence_search
#    - jira_create_issue

# 3. Configure server:
#    Name: content-management-hub
#    Port: 3200
#    Transport: STDIO

# 4. Download package and deploy

# 5. Add to Claude Desktop:
{
  "mcpServers": {
    "content-hub": {
      "command": "node",
      "args": ["/path/to/content-management-hub/index.js"]
    }
  }
}
```

### **Example 3: Data Analysis Workflow with Vector Search**

```bash
# 1. Use Workflow Template: "Data Analysis & Reporting"

# 2. Add servers:
#    - Milvus MCP Server (vector search, embeddings)
#    - Salesforce Business MCP Server (reports, analytics)

# 3. Validate configuration with drag-drop mcp.json

# 4. Generate and download workflow package

# 5. The generated server includes:
#    - Combined tools from both servers
#    - Health check endpoint
#    - Logging and monitoring
#    - Ready-to-use configuration
```

## 📊 **Available MCP Servers**

### **Salesforce Enterprise Servers**

#### 1. **Salesforce Admin MCP Server** (Port 3002)

**16 Administrative Tools**

- Org limits monitoring
- User management
- Permission sets
- Profile administration
- Organization settings
- Custom metadata management

#### 2. **Salesforce DevOps MCP Server** (Port 3003)

**10 Deployment Tools**

- Metadata deployment
- Package management
- CI/CD integration
- Change set operations
- Deployment validation
- Sandbox management

#### 3. **Salesforce Developer MCP Server** (Port 3004)

**10 Development Tools**

- SOQL query execution
- Apex class management
- Apex trigger development
- Custom object operations
- API testing
- Debug log analysis

#### 4. **Salesforce Business MCP Server** (Port 3005)

**26 Business Tools**

- Account and contact management
- Opportunity tracking
- Lead management
- Campaign operations
- Report generation
- Dashboard creation

### **Specialized Integration Servers**

#### 5. **Carbon Design System MCP Server** (Port 3009)

**4 Design Tools**

- Component library access
- Design token management
- Pattern discovery
- Documentation search

#### 6. **Milvus Vector Database MCP Server** (Port 3010)

**14 AI/ML Tools**

- Vector similarity search
- Embedding management
- Collection operations
- Index optimization
- Semantic search
- RAG tool integration

#### 7. **Atlassian MCP Server** (Port 3011)

**27 Collaboration Tools**

- Jira issue management
- Jira project operations
- Confluence page creation
- Confluence search
- Sprint management
- Documentation workflows

#### 8. **Box Cloud Storage MCP Server** (Port 3012)

**42 File Management Tools**

- File upload/download
- Folder management
- File sharing and permissions
- Search and metadata
- Collaboration features
- Version control

### **Legacy & Monolithic Servers**

#### 9. **Original Salesforce MCP Server** (Port 3001)

**59 Combined Tools** (deprecated, use specialized servers above)

- All Salesforce operations in one server
- Maintained for backward compatibility

---

**Total**: **238+ tools** across **9+ servers**

All servers support:

- ✅ STDIO transport (Claude Desktop)
- ✅ HTTP transport (Web applications)
- ✅ WebSocket bridge mode
- ✅ Health check endpoints
- ✅ Detailed logging
- ✅ Error handling

## 🔧 **Configuration**

### **Environment Variables**

Create a `.env.local` file in the root directory:

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/fusion-mcp-hub
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fusion-mcp-hub

# Authentication (NextAuth.js)
NEXTAUTH_SECRET=your-super-secret-key-min-32-chars
NEXTAUTH_URL=http://localhost:3000
# In production: https://your-domain.com

# IBM WatsonX AI (for Smart Composition)
WATSONX_API_KEY=your-watsonx-api-key
WATSONX_PROJECT_ID=your-project-id
WATSONX_URL=https://us-south.ml.cloud.ibm.com

# Optional: Salesforce (if using Salesforce servers)
SALESFORCE_USERNAME=your_username
SALESFORCE_PASSWORD=your_password_and_security_token
SALESFORCE_LOGIN_URL=https://login.salesforce.com

# Optional: Other integrations
GITHUB_TOKEN=your_github_token
ATLASSIAN_API_TOKEN=your_atlassian_token
BOX_CLIENT_ID=your_box_client_id
BOX_CLIENT_SECRET=your_box_client_secret
```

### **MCP Configuration File Location**

The application expects your `mcp.json` (Claude Desktop configuration) at:

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

You can upload this file using the validation interface (supports upload, drag-drop, or paste).

### **Database Setup**

```bash
# Local MongoDB (using Docker)
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or install MongoDB locally
brew install mongodb-community  # macOS
# See MongoDB docs for other platforms

# Seed initial data (optional)
npm run seed
```

### **Authentication Setup**

See [docs/AUTHENTICATION.md](docs/AUTHENTICATION.md) for detailed authentication configuration.

## 📚 **Documentation**

- 📖 **[Platform Guide](./PLATFORM_GUIDE.md)** - Complete platform documentation
- 🏗️ **[Custom Server Builder](./CUSTOM_SERVER_GUIDE.md)** - Build your own servers
- ☁️ **[Deployment Guide](./IBM_CLOUD_DEPLOYMENT.md)** - Production deployment
- 🔌 **[API Reference](./API_REFERENCE.md)** - HTTP and WebSocket APIs
- 🧪 **[Testing Guide](./TESTING_GUIDE.md)** - Testing your integrations

## 🤝 **Community & Contribution**

### **Community Features**

- **Server Marketplace** - Share and discover MCP servers
- **Tool Library** - Reusable tool components
- **Templates** - Quick-start server templates
- **Best Practices** - Community-driven guidelines

### **Contributing**

```bash
# Fork and clone
git clone https://github.ibm.com/your-username/fusion-mcp-hub.git

# Create feature branch
git checkout -b feature/your-feature

# Make your changes and test
npm test
npm run lint

# Submit pull request
```

**Ways to Contribute:**

- �️ **New Server Integrations** - Add support for new platforms
- 🔧 **Tool Development** - Create reusable tools
- 📖 **Documentation** - Improve guides and examples
- 🐛 **Bug Reports** - Help us improve reliability
- 💡 **Feature Requests** - Suggest new capabilities

## 🚀 **Getting Started**

### **For Developers**

1. **Explore** the Custom Server Builder
2. **Connect** your existing tools and APIs
3. **Deploy** to your preferred cloud platform
4. **Share** your servers with the community

### **For Enterprises**

1. **Evaluate** with included enterprise servers
2. **Customize** for your specific workflows
3. **Deploy** to your infrastructure
4. **Scale** across your organization

### **For AI Enthusiasts**

1. **Connect** your AI models and tools
2. **Build** intelligent automation workflows
3. **Experiment** with multi-agent systems
4. **Integrate** with popular AI platforms

---

**Ready to transform your development workflow?** Start with the Custom Server Builder and create your first MCP server in minutes!

```bash
git clone https://github.ibm.com/BPManagementTools/fusion-mcp-hub.git
cd fusion-mcp-hub
npm install && npm run dev
open http://localhost:3000/custom-servers
```

**Complete Salesforce Management Solution**

- **59 specialized tools** for comprehensive Salesforce operations (now split into role-based servers above)
- **Port**: 3001

### Additional Specialized Servers

#### Carbon for Salesforce MCP Server

**Design System Integration Hub**

- **Carbon Design System** integration for Salesforce components
- **Repository Access**: Browse and search Carbon component libraries
- **Code Discovery**: Find implementation patterns and examples
- **Metadata Access**: Component schemas and documentation
- **GitHub Integration**: Direct access to Carbon repositories

#### Milvus MCP Server

**AI-Powered Code Intelligence**

- **Vector Database**: Semantic code search and discovery
- **RAG Tools**: Retrieval Augmented Generation for code assistance
- **Similarity Search**: Find related code patterns and implementations
- **Embedding Management**: Store and query code embeddings
- **Collection Operations**: Database management and optimization

## 🎯 Key Benefits

- **Role-Based Specialization**: Connect to only the tools you need for your specific role
- **AI-Powered Development**: Leverage AI for smarter Salesforce development
- **Improved Performance**: Smaller, focused servers with faster startup times
- **Better Organization**: Tools grouped by business function and user role
- **Design System Integration**: Direct access to Carbon components and patterns
- **Semantic Code Search**: Find relevant code using natural language queries
- **Comprehensive Salesforce Tools**: 62+ tools covering all aspects of Salesforce
- **Enterprise Ready**: Built for IBM Sales Cloud with enterprise-grade features
- **Scalable Architecture**: Easy to add more specialized servers in the future
- **Open Source**: All servers are open source and extensible

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with Turbopack
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **TypeScript**: Full type safety
- **Font**: Inter (Google Fonts)

## 🛠 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Development Setup

1. **Clone the repository**:

   ```bash
   git clone https://github.com/your-org/fusion-mcp-hub
   cd fusion-mcp-hub
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start the development server**:

   ```bash
   npm run dev
   ```

4. **Open your browser**:
   ```
   http://localhost:3000
   ```

### MCP Server Setup

Each MCP server has its own setup requirements. For the specialized Salesforce servers, you'll need to set up the bridge services:

#### Quick Start with WebSocket Bridges

The easiest way to test the MCP servers locally is using the included WebSocket bridge scripts:

1. **Install and build all specialized Salesforce servers**:

   ```bash
   # Clone and setup each server
   git clone https://github.com/kirtijha/salesforce-admin-mcp-server
   git clone https://github.com/kirtijha/salesforce-devops-mcp-server
   git clone https://github.com/kirtijha/salesforce-developer-mcp-server
   git clone https://github.com/kirtijha/salesforce-business-mcp-server

   # Build each server
   cd salesforce-admin-mcp-server && npm install && npm run build && cd ..
   cd salesforce-devops-mcp-server && npm install && npm run build && cd ..
   cd salesforce-developer-mcp-server && npm install && npm run build && cd ..
   cd salesforce-business-mcp-server && npm install && npm run build && cd ..
   ```

2. **Configure Salesforce credentials** (same for all servers):

   ```bash
   # Create .env file in each server directory
   SALESFORCE_USERNAME="your_username"
   SALESFORCE_PASSWORD="your_password_and_security_token"
   SALESFORCE_LOGIN_URL="https://login.salesforce.com"  # or test.salesforce.com for sandbox
   ```

3. **Start individual bridge servers**:

   ```bash
   # From the hub directory, start any bridge:
   node mcp-bridge-admin.js      # Starts Admin server on port 3002
   node mcp-bridge-devops.js     # Starts DevOps server on port 3003
   node mcp-bridge-developer.js  # Starts Developer server on port 3004
   node mcp-bridge-business.js   # Starts Business server on port 3005
   node mcp-bridge-carbon.js     # Starts Carbon server on port 3009
   node mcp-bridge-milvus.js     # Starts Milvus server on port 3010
   node mcp-bridge-atlassian.js  # Starts Atlassian server on port 3011
   node mcp-bridge-box.js        # Starts Box server on port 3012
   ```

   **Note for External Servers**: Before starting the Atlassian and Box bridge servers, ensure their HTTP servers are running:

   ```bash
   # Terminal 1: Start Atlassian HTTP server
   cd ../mcp-atlassian && source .venv/bin/activate && python http_server.py

   # Terminal 2: Start Box HTTP server
   cd ../mcp-server-box && source .venv/bin/activate && python http_server.py

   # Terminal 3: Start bridges (from hub directory)
   node mcp-bridge-atlassian.js  # Connects to http://localhost:3007
   node mcp-bridge-box.js        # Connects to http://localhost:3008
   ```

4. **Connect and test in the hub**:
   - Navigate to any server page in the hub
   - The connection form will auto-populate with the correct WebSocket endpoint
   - Click "Connect to Server" to establish connection
   - Use the "Server Testing" tab to test individual tools

#### Detailed Server Setup

##### Salesforce Admin MCP Server (Port 3002)

```bash
git clone https://github.com/kirtijha/salesforce-admin-mcp-server
cd salesforce-admin-mcp-server
npm install && npm run build
# Configure .env file with Salesforce credentials
# Start bridge: node ../fusion-mcp-hub/mcp-bridge-admin.js
```

##### Salesforce DevOps MCP Server (Port 3003)

```bash
git clone https://github.com/kirtijha/salesforce-devops-mcp-server
cd salesforce-devops-mcp-server
npm install && npm run build
# Configure .env file with Salesforce credentials
# Start bridge: node ../fusion-mcp-hub/mcp-bridge-devops.js
```

##### Salesforce Developer MCP Server (Port 3004)

```bash
git clone https://github.com/kirtijha/salesforce-developer-mcp-server
cd salesforce-developer-mcp-server
npm install && npm run build
# Configure .env file with Salesforce credentials
# Start bridge: node ../fusion-mcp-hub/mcp-bridge-developer.js
```

##### Salesforce Business MCP Server (Port 3005)

```bash
git clone https://github.com/kirtijha/salesforce-business-mcp-server
cd salesforce-business-mcp-server
npm install && npm run build
# Configure .env file with Salesforce credentials
# Start bridge: node ../fusion-mcp-hub/mcp-bridge-business.js
```

##### Original Salesforce MCP Server (Legacy - Port 3001)

```bash
npm install @kirtijha/salesforce-mcp-server
# Configure Salesforce credentials
export SALESFORCE_USERNAME="your_username"
export SALESFORCE_PASSWORD="your_password_and_security_token"
```

#### Carbon for Salesforce MCP Server

```bash
git clone https://github.com/your-org/carbon-salesforce-mcp-server
npm install && npm run build
```

#### Milvus MCP Server

```bash
git clone https://github.com/your-org/mcp-server-isc-milvus
pip install -r requirements.txt
python run_server.py
```

## 🧪 **Testing & Development**

### **Running Individual Bridge Servers**

For local testing, use the included WebSocket bridge scripts:

```bash
# Terminal 1: Start the hub
npm run dev

# Terminal 2: Start a bridge server (example: Admin)
node mcp-bridge-admin.js

# Bridge servers will connect to their respective MCP servers
# Admin: ws://localhost:3002
# DevOps: ws://localhost:3003
# Developer: ws://localhost:3004
# Business: ws://localhost:3005
```

### **Server Connection Testing**

1. Navigate to a server page (e.g., `/servers/salesforce-admin`)
2. The connection form auto-populates with the correct endpoint
3. Click "Connect to Server"
4. Switch to "Server Testing" tab
5. Select a tool from the dropdown
6. Fill in parameters
7. Click "Execute Tool" to test with live data

### **MCP Configuration Validation Testing**

```bash
# 1. Navigate to Smart Composition or Custom Server
open http://localhost:3000/composition

# 2. Select servers that require configuration

# 3. Try all upload methods:

# Method 1: File Upload
# - Click "Upload mcp.json"
# - Browse and select your config file

# Method 2: Drag & Drop
# - Drag your mcp.json file into the upload zone
# - File is automatically validated

# Method 3: Paste JSON
# - Click "Paste JSON" tab
# - Paste your configuration
# - Click "Validate Configuration"

# 4. Review validation results:
# - Green badges = Configured ✓
# - Red badges = Missing ✗
# - Copy snippets for missing servers

# 5. Click "Recheck Configuration" after updating your config
```

### **Running Tests**

```bash
# Lint code
npm run lint
npm run lint:fix

# Format code
npm run prettier:write

# Validate authentication setup
npm run validate-auth

# Type checking
npm run compile
```

### **Development Tips**

- **Hot Reload**: Changes to components auto-refresh
- **Error Overlay**: TypeScript and runtime errors show in browser
- **React DevTools**: Install extension for component debugging
- **Network Tab**: Monitor API calls and WebSocket connections
- **Console Logs**: Server logs show detailed connection info

## � **Troubleshooting**

### **Common Issues**

#### Connection Issues

**Problem**: Cannot connect to MCP server

```bash
# Check if bridge server is running
ps aux | grep mcp-bridge

# Restart bridge server
node mcp-bridge-admin.js

# Check WebSocket endpoint
# Should see: "WebSocket server listening on port XXXX"
```

**Problem**: "Server not configured" error

- Solution: Upload your `mcp.json` file using the validation interface
- Ensure the server ID in your config matches the one in Fusion MCP Hub
- Use drag-drop, upload, or paste JSON to provide configuration

#### Validation Issues

**Problem**: Configuration validation keeps failing after upload

```bash
# 1. Check your mcp.json format
{
  "mcpServers": {
    "salesforce-admin": {  // Server ID must match exactly
      "command": "node",
      "args": ["/path/to/server"]
    }
  }
}

# 2. Clear session storage and re-upload
# Open browser console and run:
sessionStorage.clear()

# 3. Check browser console for error messages
```

**Problem**: Drag-and-drop not working

- Ensure you're dragging a `.json` file
- Check browser console for errors
- Try using the file upload button instead
- Or paste JSON directly using the "Paste JSON" tab

#### Build Issues

**Problem**: TypeScript compilation errors

```bash
# Clean and reinstall
rm -rf node_modules .next
npm install
npm run build
```

**Problem**: MongoDB connection failed

```bash
# Check MongoDB is running
docker ps | grep mongo

# Or check local installation
brew services list | grep mongodb

# Verify connection string in .env.local
echo $MONGODB_URI
```

#### Authentication Issues

**Problem**: "Unauthorized" or session errors

```bash
# 1. Check NEXTAUTH_SECRET is set
echo $NEXTAUTH_SECRET

# 2. Verify NEXTAUTH_URL matches your current URL
# Development: http://localhost:3000
# Production: https://your-domain.com

# 3. Run auth validation
npm run validate-auth

# 4. Clear browser cookies and try again
```

### **Getting Help**

If you encounter issues:

1. **Check Browser Console**: Press F12 and look for error messages
2. **Check Server Logs**: Terminal output shows detailed connection info
3. **Verify Environment**: Ensure all required env variables are set
4. **Clear Cache**: Try clearing browser cache and session storage
5. **Restart Services**: Restart the hub and bridge servers

## 📚 **Documentation**

- 📖 **[Authentication Setup](./docs/AUTHENTICATION.md)** - Configure NextAuth.js and user management
- 🏗️ **[Architecture Guide](./docs/ARCHITECTURE.md)** - System design and patterns
- 🔌 **[API Reference](./docs/API_REFERENCE.md)** - REST and WebSocket APIs
- 🎯 **[Smart Composition Guide](./docs/SMART_COMPOSITION.md)** - AI workflow builder
- 🔧 **[Custom Server Guide](./docs/CUSTOM_SERVER.md)** - Build your own servers
- ☁️ **[Deployment Guide](./docs/DEPLOYMENT.md)** - Production deployment
- 🧪 **[Testing Guide](./docs/TESTING.md)** - Testing your integrations

## 🤝 **Contributing**

We welcome contributions to make Fusion MCP Hub even better!

### **Ways to Contribute**

- 🐛 **Bug Reports**: Found a bug? Open an issue with reproduction steps
- 💡 **Feature Requests**: Have an idea? Share it in discussions
- 🔧 **Code Contributions**: Submit PRs for bug fixes or new features
- 📖 **Documentation**: Improve guides, add examples, fix typos
- 🎨 **UI/UX**: Enhance the interface and user experience
- 🧪 **Testing**: Add tests, improve test coverage
- 🌍 **Translations**: Help make the platform accessible globally

### **Development Setup**

```bash
# Fork and clone the repository
git clone https://github.ibm.com/your-username/fusion-mcp-hub.git
cd fusion-mcp-hub

# Create a feature branch
git checkout -b feature/your-feature-name

# Install dependencies
npm install

# Make your changes and test
npm run dev
npm run lint
npm run build

# Commit with clear messages
git commit -m "feat: add amazing feature"

# Push and create a pull request
git push origin feature/your-feature-name
```

### **Code Style**

- Follow existing code patterns and conventions
- Use TypeScript for type safety
- Write clear, descriptive commit messages
- Add comments for complex logic
- Update documentation for new features
- Ensure all tests pass before submitting

### **Pull Request Guidelines**

1. **Clear Description**: Explain what and why
2. **Screenshots**: For UI changes, include before/after
3. **Tests**: Add or update tests as needed
4. **Documentation**: Update relevant docs
5. **No Breaking Changes**: Unless discussed and approved

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- **Anthropic** for the Model Context Protocol specification
- **IBM** for WatsonX AI integration
- **Vercel** for the Next.js framework and hosting
- **MongoDB** for database solutions
- **Radix UI** for accessible component primitives
- **Tailwind CSS** for the styling system
- **Framer Motion** for animation capabilities

## 📞 **Support & Contact**

- 📧 **Email**: support@fusion-mcp-hub.com
- 💬 **Discussions**: [GitHub Discussions](https://github.ibm.com/BPManagementTools/fusion-mcp-hub/discussions)
- 🐛 **Issues**: [GitHub Issues](https://github.ibm.com/BPManagementTools/fusion-mcp-hub/issues)
- 📚 **Documentation**: [docs/](./docs/)

---

**Built with ❤️ for the AI development community**

**Star ⭐ this repo if you find it useful!**

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- **Anthropic** for the Model Context Protocol specification
- **IBM** for WatsonX AI integration
- **Vercel** for the Next.js framework and hosting
- **MongoDB** for database solutions
- **Radix UI** for accessible component primitives
- **Tailwind CSS** for the styling system
- **Framer Motion** for animation capabilities

## 📞 **Support & Contact**

- 📧 **Email**: support@fusion-mcp-hub.com
- 💬 **Discussions**: [GitHub Discussions](https://github.ibm.com/BPManagementTools/fusion-mcp-hub/discussions)
- 🐛 **Issues**: [GitHub Issues](https://github.ibm.com/BPManagementTools/fusion-mcp-hub/issues)
- 📚 **Documentation**: [docs/](./docs/)

---

**Built with ❤️ for the AI development community**

**Star ⭐ this repo if you find it useful!**
