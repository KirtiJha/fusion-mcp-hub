# ISC Code-Connect MCP Hub

A modern, interactive web application showcasing IBM Sales Cloud's Model Context Protocol (MCP) servers designed for Salesforce developers. This hub provides comprehensive information about three specialized MCP servers that enhance Salesforce development workflows with AI-powered assistance.

## 🚀 Featured MCP Servers

### 1. Salesforce Code Assistant Agent
- **Language**: Python
- **Category**: AI Agent
- **Description**: AI-powered agent with LangGraph integration for complex Salesforce development workflows
- **Key Features**:
  - LangGraph integration for complex workflows
  - Swarm agent architecture
  - Tool calling capabilities
  - Jupyter notebook examples
  - Mock LLM support for testing

### 2. Carbon for Salesforce MCP Server
- **Language**: TypeScript
- **Category**: Data Access
- **Description**: TypeScript-based MCP server providing access to Carbon repository data and Salesforce component information
- **Key Features**:
  - Carbon repository integration
  - File and directory browsing
  - Component metadata access
  - GitHub API integration
  - Search capabilities across repositories

### 3. Milvus MCP Server
- **Language**: Python
- **Category**: Vector Database
- **Description**: Python-based MCP server for vector database operations, enabling semantic search and AI-powered code discovery
- **Key Features**:
  - Vector database integration
  - Semantic search capabilities
  - Code embedding and retrieval
  - Collection management
  - RAG (Retrieval Augmented Generation) tools

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with Turbopack
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **TypeScript**: Full type safety
- **Font**: Inter (Google Fonts)

## 🏃‍♂️ Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/isc-code-connect-mcp-hub.git
   cd isc-code-connect-mcp-hub
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Homepage with hero and overview
│   ├── servers/
│   │   └── page.tsx        # Detailed servers page
│   └── globals.css         # Global styles
├── components/
│   ├── Hero.tsx            # Hero section with animations
│   ├── Features.tsx        # Features showcase
│   ├── MCPServerCard.tsx   # Individual server cards
│   └── GetStarted.tsx      # Setup instructions
└── data/
    └── mcpServers.ts       # Server data and configuration
```

## 🎨 Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Interactive Components**: Expandable sections for tools and setup instructions
- **Smooth Animations**: Framer Motion powered animations and transitions
- **Modern UI**: Clean, professional design with gradient backgrounds
- **Comprehensive Information**: Detailed documentation for each MCP server
- **Easy Navigation**: Intuitive layout with clear call-to-actions

## 🔧 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production with Turbopack
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 📚 MCP Server Setup

Each MCP server has detailed setup instructions available in the hub. Click on any server card to expand and view:

- Installation steps
- Configuration requirements
- Available tools and their usage
- Code examples
- Use cases

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🏢 About IBM Sales Cloud

This project is part of IBM Sales Cloud's initiative to enhance Salesforce development workflows with AI-powered tools and Model Context Protocol servers.

## 🐛 Issues & Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/your-org/isc-code-connect-mcp-hub/issues) page
2. Create a new issue if your problem isn't already reported
3. Provide detailed information about your environment and the issue

## 🌟 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Animated with [Framer Motion](https://www.framer.com/motion/)
- Icons from [Lucide](https://lucide.dev/)
- UI components from [Radix UI](https://www.radix-ui.com/)

---

**Built with ❤️ for Salesforce developers**
