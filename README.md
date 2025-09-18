# ISC Code-Connect MCP Hub

A modern, interactive web interface showcasing three specialized Model Context Protocol (MCP) servers designed for Salesforce developers in the IBM Sales Cloud project. This hub provides comprehensive documentation, setup guides, and tool references for enhanced AI-powered Salesforce development workflows.

## 🚀 Featured MCP Servers

### 1. Salesforce MCP Server
**The Complete Salesforce Management Solution**
- **59 specialized tools** for comprehensive Salesforce operations
- **Data Management**: CRUD operations, bulk processing, import/export
- **Development Tools**: Apex code management, testing, debugging
- **DevOps**: Deployments, change sets, sandbox management
- **Security**: User management, permissions, field-level security
- **Analytics**: Reports, dashboards, platform events

### 2. Carbon for Salesforce MCP Server  
**Design System Integration Hub**
- **Carbon Design System** integration for Salesforce components
- **Repository Access**: Browse and search Carbon component libraries
- **Code Discovery**: Find implementation patterns and examples
- **Metadata Access**: Component schemas and documentation
- **GitHub Integration**: Direct access to Carbon repositories

### 3. Milvus MCP Server
**AI-Powered Code Intelligence**
- **Vector Database**: Semantic code search and discovery
- **RAG Tools**: Retrieval Augmented Generation for code assistance
- **Similarity Search**: Find related code patterns and implementations
- **Embedding Management**: Store and query code embeddings
- **Collection Operations**: Database management and optimization

## 🎯 Key Benefits

- **AI-Powered Development**: Leverage AI for smarter Salesforce development
- **Design System Integration**: Direct access to Carbon components and patterns
- **Semantic Code Search**: Find relevant code using natural language queries
- **Comprehensive Salesforce Tools**: 59+ tools covering all aspects of Salesforce
- **Enterprise Ready**: Built for IBM Sales Cloud with enterprise-grade features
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

Each MCP server has its own setup requirements:

#### Salesforce MCP Server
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