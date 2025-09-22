# ISC Code Connect MCP Hub

A comprehensive Model Context Protocol (MCP) hub providing 9 specialized servers with 238 total tools for Salesforce, IBM Carbon Design System, Milvus vector database, Box cloud storage, and Atlassian products.

**🆕 NEW**: **Custom Server Builder** - Create personalized MCP servers by combining tools from multiple sources with dual STDIO/HTTP support!

## 🌟 **Complete MCP Server Ecosystem**

### 📊 Server Overview

| Server                                                     | Port | Tools   | Focus Area                 | Status    |
| ---------------------------------------------------------- | ---- | ------- | -------------------------- | --------- |
| **🔧 Custom Server Builder**                              | -    | Custom  | **Personalized Servers**  | ✅ **NEW** |
| [Salesforce Main](./salesforce-mcp-server/)                | 3000 | 39      | Complete Salesforce API    | ✅ Active |
| [Salesforce Business](./salesforce-business-mcp-server/)   | 3001 | 25      | Business Operations        | ✅ Active |
| [Salesforce Developer](./salesforce-developer-mcp-server/) | 3002 | 29      | Code Development           | ✅ Active |
| [Salesforce DevOps](./salesforce-devops-mcp-server/)       | 3003 | 29      | Deployment & Testing       | ✅ Active |
| [Salesforce Admin](./salesforce-admin-mcp-server/)         | 3004 | 29      | System Administration      | ✅ Active |
| [Carbon Salesforce](./carbon-salesforce-mcp-server/)       | 3005 | 4       | IBM Design System          | ✅ Active |
| [Milvus Vector](./mcp-server-isc-milvus/)                  | 3006 | 14      | Vector Database            | ✅ Active |
| [Atlassian MCP](../mcp-atlassian/)                         | 3007 | 27      | Confluence & Jira          | ✅ Active |
| [Box MCP](../mcp-server-box/)                              | 3008 | 42      | Box Cloud Storage          | ✅ Active |
| **Total Available Tools**                                  |      | **238** | **Enterprise Integration** |           |

## 🚀 **Quick Start All Servers**

### 🔧 **Custom Server Builder** (Try First!)

Create your own personalized MCP server in minutes:

```bash
# 1. Start the MCP Hub
npm run dev

# 2. Open Custom Server Builder
open http://localhost:3000/custom-servers

# 3. Select tools from multiple servers
# 4. Download your custom server package
# 5. Deploy with dual-mode support (STDIO + HTTP)
```

### Start All HTTP Servers

```bash
# Clone all repositories
git clone https://github.com/kirtijha/isc-code-connect-mcp-hub.git
cd isc-code-connect-mcp-hub

# Start all internal servers
./start-all-servers.sh

# Start additional external servers (separate terminals required)
# Terminal 1: Atlassian MCP Server
cd ../mcp-atlassian && source .venv/bin/activate && python http_server.py

# Terminal 2: Box MCP Server
cd ../mcp-server-box && source .venv/bin/activate && python http_server.py
```

**Note**: The `start-all-servers.sh` script starts the 7 internal hub servers. The Atlassian and Box servers are external and need to be started separately as shown above.

### Health Check All Servers

```bash
# Check all server status
curl http://localhost:3000/health  # Salesforce Main (39 tools)
curl http://localhost:3001/health  # Salesforce Business (25 tools)
curl http://localhost:3002/health  # Salesforce Developer (29 tools)
curl http://localhost:3003/health  # Salesforce DevOps (29 tools)
curl http://localhost:3004/health  # Salesforce Admin (29 tools)
curl http://localhost:3005/health  # Carbon Salesforce (4 tools)
curl http://localhost:3006/health  # Milvus Vector (14 tools)
curl http://localhost:3007/health  # Atlassian MCP (27 tools)
curl http://localhost:3008/health  # Box MCP (42 tools)
```

## 🔄 **Dual Connection Architecture**

All servers support **both HTTP and WebSocket connections** for maximum deployment flexibility:

### **HTTP Connections (Modern)**

Direct REST API access - ideal for production deployments:

```bash
# Direct HTTP connections (no bridge required)
http://localhost:3000  # Salesforce Main
http://localhost:3001  # Salesforce Business
http://localhost:3002  # Salesforce Developer
http://localhost:3003  # Salesforce DevOps
http://localhost:3004  # Salesforce Admin
http://localhost:3005  # Carbon Salesforce
http://localhost:3006  # Milvus Vector
```

### **WebSocket Connections (Legacy)**

Bridge-based connections for compatibility with existing setups:

```bash
# WebSocket connections (via bridge files)
ws://localhost:3001   # Salesforce Main (via mcp-bridge.js)
ws://localhost:3008   # Salesforce Business (via mcp-bridge-business.js)
ws://localhost:3007   # Salesforce Developer (via mcp-bridge-developer.js)
ws://localhost:3006   # Salesforce DevOps (via mcp-bridge-devops.js)
ws://localhost:3005   # Salesforce Admin (via mcp-bridge-admin.js)
ws://localhost:3009   # Carbon Salesforce (via mcp-bridge-carbon.js)
ws://localhost:3010   # Milvus Vector (via mcp-bridge-milvus.js)
ws://localhost:3011   # Atlassian MCP (via mcp-bridge-atlassian.js)
ws://localhost:3012   # Box MCP (via mcp-bridge-box.js)
```

### **Connection Benefits**

| Connection Type | Use Case                           | Benefits                                                     |
| --------------- | ---------------------------------- | ------------------------------------------------------------ |
| **HTTP**        | Production, Cloud, CI/CD           | No bridge dependency, simpler deployment, better performance |
| **WebSocket**   | Legacy, Development, Compatibility | Existing workflow compatibility, stdio protocol support      |

**Choose Your Connection Method:**

- 🚀 **HTTP**: Recommended for new deployments and production environments
- 🔄 **WebSocket**: Use for existing setups or when bridge functionality is required

## 🌐 **Production Deployment**

### **IBM Cloud Ready**

All servers are designed for seamless IBM Cloud deployment:

```bash
# Production endpoints (after IBM Cloud deployment)
https://salesforce-main-mcp.us-south.cf.appdomain.cloud      # 39 tools
https://salesforce-business-mcp.us-south.cf.appdomain.cloud  # 25 tools
https://salesforce-developer-mcp.us-south.cf.appdomain.cloud # 29 tools
https://salesforce-devops-mcp.us-south.cf.appdomain.cloud    # 29 tools
https://salesforce-admin-mcp.us-south.cf.appdomain.cloud     # 29 tools
https://carbon-salesforce-mcp.us-south.cf.appdomain.cloud    # 4 tools
https://milvus-vector-mcp.us-south.cf.appdomain.cloud        # 14 tools
```

**Key Benefits:**

- ✅ **No Bridge Required** - Direct HTTP API access eliminates bridge middleware
- ✅ **Cloud Native** - Built for IBM Cloud Foundry and Code Engine
- ✅ **Scalable** - Auto-scaling with load balancing
- ✅ **Enterprise Security** - IBM API Gateway integration
- ✅ **Simple Migration** - Just update endpoints in Claude Desktop config

📖 **[Complete IBM Cloud Deployment Guide](./IBM_CLOUD_DEPLOYMENT.md)**

## 📋 **Server Details**

**Complete System Administration Solution**

- **16 specialized administrative tools** for comprehensive system management
- **User Management**: Profiles, permission sets, roles, security analysis
- **Object & Field Management**: Custom objects/fields with automated permissions
- **Security & Compliance**: Connected apps, territory management, approval processes
- **Monitoring & Analytics**: Org limits, audit trails, performance tracking
- **Port**: 3002

#### 2. Salesforce DevOps MCP Server 🚀

**Deployment & Environment Management Hub**

- **10 specialized DevOps tools** for CI/CD workflows and environment management
- **Change Management**: Change sets, package management, deployment validation
- **Environment Management**: Scratch orgs, sandboxes, environment comparison
- **Code Quality**: Static analysis, test execution, code coverage tracking
- **Monitoring & Debugging**: Debug logs, error tracking, usage analytics
- **Port**: 3003

#### 3. Salesforce Developer MCP Server 💻

**Apex Development & Integration Platform**

- **10 specialized development tools** for Apex coding and integration workflows
- **Apex Development**: Read/write classes and triggers with intelligent assistance
- **Anonymous Execution**: Test code snippets and debug logic interactively
- **Real-time Integration**: Platform Events, Streaming API, Change Data Capture
- **External Integration**: REST/SOAP callouts with comprehensive testing
- **Heroku Connect**: Bi-directional data synchronization setup
- **Port**: 3004

#### 4. Salesforce Business MCP Server 💼

**Business Operations & Data Management Suite**

- **26 specialized business tools** for comprehensive data and process management
- **Core Data Operations**: SOQL/SOSL queries, CRUD, bulk processing, import/export
- **Analytics & Reporting**: Dashboards, reports, forecasting, Einstein Analytics
- **Business Automation**: Flows, Process Builder, Workflow Rules, approval processes
- **Communication**: Email templates, Chatter posts, Knowledge articles, file management
- **Customer Service**: Case escalation, SLA management, territory assignment
- **Port**: 3005

#### 5. Original Salesforce MCP Server (Legacy)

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
   git clone https://github.com/your-org/isc-code-connect-mcp-hub
   cd isc-code-connect-mcp-hub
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
# Start bridge: node ../isc-code-connect-mcp-hub/mcp-bridge-admin.js
```

##### Salesforce DevOps MCP Server (Port 3003)

```bash
git clone https://github.com/kirtijha/salesforce-devops-mcp-server
cd salesforce-devops-mcp-server
npm install && npm run build
# Configure .env file with Salesforce credentials
# Start bridge: node ../isc-code-connect-mcp-hub/mcp-bridge-devops.js
```

##### Salesforce Developer MCP Server (Port 3004)

```bash
git clone https://github.com/kirtijha/salesforce-developer-mcp-server
cd salesforce-developer-mcp-server
npm install && npm run build
# Configure .env file with Salesforce credentials
# Start bridge: node ../isc-code-connect-mcp-hub/mcp-bridge-developer.js
```

##### Salesforce Business MCP Server (Port 3005)

```bash
git clone https://github.com/kirtijha/salesforce-business-mcp-server
cd salesforce-business-mcp-server
npm install && npm run build
# Configure .env file with Salesforce credentials
# Start bridge: node ../isc-code-connect-mcp-hub/mcp-bridge-business.js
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

## 🧪 Testing & Connection Guide

### Step-by-Step Testing Process

1. **Start the Hub**:

   ```bash
   cd isc-code-connect-mcp-hub
   npm run dev
   # Hub runs on http://localhost:3000
   ```

2. **Start a Bridge Server** (example with Admin server):

   ```bash
   # In a new terminal
   cd isc-code-connect-mcp-hub
   node mcp-bridge-admin.js
   # Bridge runs on ws://localhost:3002
   ```

3. **Connect in the Hub**:

   - Navigate to "Salesforce Admin MCP Server" page
   - Connection form shows `ws://localhost:3002` (auto-populated)
   - Click "Connect to Server"
   - Status shows "Connected" with green indicator

4. **Test Tools**:
   - Switch to "Server Testing" tab
   - Select any tool from the dropdown (e.g., "salesforce_org_limits")
   - Fill in required parameters
   - Click "Execute Tool" to test with live Salesforce data

### Connection Endpoints

Each specialized server runs on a different port:

| Server        | Default Endpoint      | Port | Tools                   |
| ------------- | --------------------- | ---- | ----------------------- |
| **Admin**     | `ws://localhost:3002` | 3002 | 16 administrative tools |
| **DevOps**    | `ws://localhost:3003` | 3003 | 10 deployment tools     |
| **Developer** | `ws://localhost:3004` | 3004 | 10 development tools    |
| **Business**  | `ws://localhost:3005` | 3005 | 26 business tools       |
| **Legacy**    | `ws://localhost:3001` | 3001 | 59 legacy tools         |

### Troubleshooting

**Connection Issues:**

- Ensure the bridge server is running and showing "WebSocket server listening on port XXXX"
- Check that Salesforce credentials are configured in the server's .env file
- Verify the endpoint URL matches the running bridge port

**Tool Execution Issues:**

- Check Salesforce credentials and org access
- Verify required parameters are provided correctly
- Check the bridge terminal for detailed error messages

**Build Issues:**

- Ensure Node.js 18+ is installed
- Run `npm install` in each server directory
- Check that TypeScript compilation completes without errors

## 📁 Project Structure

```
isc-code-connect-mcp-hub/
├── src/
│   ├── app/                    # Next.js app router
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   └── servers/           # Server detail pages
│   ├── components/            # React components
│   │   ├── Hero.tsx           # Hero section
│   │   ├── Features.tsx       # Features showcase
│   │   ├── MCPServerCard.tsx  # Server card component
│   │   └── GetStarted.tsx     # Getting started section
│   └── data/
│       └── mcpServers.ts      # MCP server data and types
├── public/                    # Static assets
├── package.json
└── README.md
```

## 🎨 Features

### 🔧 **Custom Server Builder** (NEW!)

**Create personalized MCP servers by combining tools from multiple sources:**

- **Tool Selection**: Pick and choose from 238+ available tools across all servers
- **Dual Transport**: Generated servers support both STDIO and HTTP protocols
- **Production Ready**: Includes health checks, monitoring, and error handling
- **VS Code Integration**: Auto-generated configuration files for immediate use
- **Comprehensive Documentation**: Each server comes with setup guides and API docs

#### How It Works:

1. **Select Tools**: Browse and select tools from Salesforce, Milvus, Box, and Atlassian servers
2. **Configure Server**: Set name, description, port, and deployment options
3. **Generate & Download**: Get a complete, ready-to-deploy MCP server package
4. **Deploy**: Use STDIO mode for VS Code or HTTP mode for web applications

#### Example Use Cases:

- **Salesforce Developer Kit**: Combine Salesforce SOQL, Apex, and metadata tools
- **Content Management Hub**: Mix Box storage with Confluence documentation tools
- **Data Analytics Server**: Combine Milvus vector search with Salesforce reporting
- **DevOps Pipeline**: Merge Salesforce deployment with Jira tracking tools

🚀 **[Try the Custom Server Builder](http://localhost:3000/custom-servers)**

### Interactive UI

- **Responsive Design**: Works on all devices and screen sizes
- **Smooth Animations**: Framer Motion powered transitions
- **Modern Design**: Clean, professional interface with gradients
- **Accessible**: Built with accessibility best practices

### Comprehensive Information

- **Tool Documentation**: Detailed information about each MCP tool
- **Setup Guides**: Step-by-step installation instructions
- **Use Cases**: Real-world application examples
- **Code Examples**: Practical implementation snippets

### Enhanced UX

- **Expandable Sections**: Accordion-style tool and setup information
- **Visual Hierarchy**: Clear organization of information
- **Interactive Cards**: Hover effects and smooth transitions
- **Type Safety**: Full TypeScript implementation

## 🏗 Architecture

This hub showcases a modern approach to AI-powered development tooling:

- **Model Context Protocol (MCP)**: Standard interface for AI tool integration
- **Modular Design**: Each server focuses on specific capabilities
- **Comprehensive Coverage**: From low-level data operations to high-level workflows
- **Enterprise Integration**: Built for real-world Salesforce development scenarios

## 📚 Documentation

Each MCP server includes:

- Comprehensive tool documentation
- Setup and configuration guides
- Code examples and use cases
- API references and schemas
- Troubleshooting guides

## 🚀 Deployment

### Vercel (Recommended)

```bash
npm run build
# Deploy to Vercel
vercel --prod
```

### Docker

```bash
# Build the application
npm run build

# Create Docker image
docker build -t mcp-hub .

# Run container
docker run -p 3000:3000 mcp-hub
```

## 🤝 Contributing

These MCP servers are open source and welcome contributions:

- Bug reports and feature requests
- Code contributions and improvements
- Documentation enhancements
- Community examples and patterns

## 📞 Support

For questions, issues, or support:

- Check individual server documentation
- Open GitHub issues in respective repositories
- Contact the IBM Sales Cloud development team

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for Salesforce developers by the IBM Sales Cloud team**
