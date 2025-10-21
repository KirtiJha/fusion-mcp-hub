"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Book,
  Code,
  Zap,
  Server,
  GitBranch,
  Lock,
  ArrowRight,
  Terminal,
  Users,
  Globe,
  Shield,
  Workflow,
  ChevronDown,
  ExternalLink,
  CheckCircle,
  Package,
} from "lucide-react";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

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
          content: "Fusion MCP Hub is a universal platform for building, deploying, and managing Model Context Protocol (MCP) servers. It provides both a visual web interface and a powerful CLI tool (fmcp) for developers.",
          links: [
            { name: "About Fusion MCP", href: "/about" },
            { name: "Platform Overview", href: "/" },
          ],
        },
        {
          title: "Quick Start",
          content: "Get started in 3 simple steps: 1) Sign in with GitHub, 2) Browse or create a custom server, 3) Download and configure for your AI assistant.",
          links: [
            { name: "Sign Up", href: "/auth/register" },
            { name: "Browse Servers", href: "/servers" },
          ],
        },
        {
          title: "Installation",
          content: "Install the CLI tool globally: npm install -g fusion-mcp-cli. Then authenticate with: fmcp auth login",
          links: [
            { name: "CLI Documentation", href: "#cli-reference" },
          ],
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
          content: "Fusion MCP Hub offers 9+ pre-built servers including Salesforce (151 tools), Atlassian (27 tools), Box (42 tools), IBM Carbon Design, and more.",
          links: [
            { name: "Browse All Servers", href: "/servers" },
          ],
        },
        {
          title: "Server Configuration",
          content: "Each server comes with detailed configuration instructions. Most servers support both STDIO and HTTP protocols with environment variable configuration.",
          links: [
            { name: "View Servers", href: "/servers" },
          ],
        },
        {
          title: "Connection Types",
          content: "MCP servers support two connection protocols: STDIO (standard input/output) for local processes, and HTTP for remote server connections.",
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
          content: "Use the Custom Server Builder to select from 238+ tools across multiple categories. Choose only the tools you need to avoid context overload.",
          links: [
            { name: "Open Server Builder", href: "/custom-server" },
          ],
        },
        {
          title: "Tool Selection",
          content: "Browse tools by category (Enterprise CRM, Collaboration, Cloud Storage, etc.) and add them to your custom server configuration.",
          links: [
            { name: "Build Server", href: "/custom-server" },
          ],
        },
        {
          title: "Configuration Methods",
          content: "Upload config files via drag-and-drop, paste JSON directly, pull from GitHub, or build from scratch using our visual interface.",
          links: [
            { name: "Custom Server Page", href: "/custom-server" },
          ],
        },
        {
          title: "Package & Download",
          content: "Download your custom server as a ready-to-use package with config files, installation scripts, and documentation.",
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
          content: "Describe your workflow in natural language and get AI-powered recommendations for the optimal combination of MCP servers and tools.",
          links: [
            { name: "Try Composition", href: "/composition" },
          ],
        },
        {
          title: "AI Analysis",
          content: "Our Smart Composition Engine analyzes your requirements and suggests the most relevant tools, avoiding redundancy and conflicts.",
          links: [
            { name: "Composition Engine", href: "/composition" },
          ],
        },
        {
          title: "Testing Workflows",
          content: "Test your composed workflows with real-time previews and tool execution testing before deployment.",
        },
      ],
    },
    {
      id: "cli-reference",
      title: "CLI Reference (fmcp)",
      icon: Terminal,
      color: "from-orange-500 to-red-500",
      description: "Command-line interface for automation and CI/CD",
      subsections: [
        {
          title: "Installation",
          content: "Install the CLI globally using npm: npm install -g fusion-mcp-cli",
          codeBlock: {
            language: "bash",
            code: `# Install globally
npm install -g fusion-mcp-cli

# Verify installation
fmcp --version`,
          },
        },
        {
          title: "Authentication",
          content: "Authenticate with your Fusion MCP Hub account using API tokens.",
          codeBlock: {
            language: "bash",
            code: `# Login with API token
fmcp auth login

# Check authentication status
fmcp auth status

# Logout
fmcp auth logout`,
          },
        },
        {
          title: "Server Management",
          content: "Pull servers locally, edit them, and push changes back with version control.",
          codeBlock: {
            language: "bash",
            code: `# Pull a server locally
fmcp server pull <server-id>

# Push changes with version bump
fmcp server push <server-id> --minor -m "Added new feature"

# Available version flags: --major, --minor, --patch`,
          },
        },
        {
          title: "Workspace Management",
          content: "List workspaces and switch between different environments.",
          codeBlock: {
            language: "bash",
            code: `# List all workspaces
fmcp workspace list

# Switch workspace
fmcp workspace switch <workspace-name>`,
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
          content: "Sign in securely using your GitHub account with NextAuth.js integration.",
          links: [
            { name: "Sign In", href: "/login" },
          ],
        },
        {
          title: "API Tokens",
          content: "Generate API tokens for CLI authentication and programmatic access to your servers.",
        },
        {
          title: "Workspace Isolation",
          content: "Organize servers into workspaces with team-based access control and permissions.",
          links: [
            { name: "Manage Workspaces", href: "/workspaces" },
          ],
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
          content: "Download server packages and add them to Claude Desktop's configuration file for seamless integration.",
        },
        {
          title: "VS Code / Cursor",
          content: "Configure MCP servers in VS Code or Cursor IDE for enhanced AI-powered coding assistance.",
        },
        {
          title: "GitHub Copilot",
          content: "Integrate custom MCP servers with GitHub Copilot for expanded tool capabilities.",
        },
        {
          title: "Docker Deployment",
          content: "Deploy MCP servers as Docker containers for scalable, cloud-native deployments.",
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
          content: "Fusion MCP Hub provides REST APIs for server management, tool testing, and workspace operations.",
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
          content: "Learn about the Model Context Protocol specification and how it enables AI assistants to interact with external tools.",
          links: [
            { name: "MCP Official Docs", href: "https://modelcontextprotocol.io", external: true },
          ],
        },
        {
          title: "Tool Schemas",
          content: "Understand tool schema definitions, input parameters, and response formats for custom tool development.",
        },
      ],
    },
  ];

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

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-950 text-white pt-16 relative">
        {/* Grid Pattern Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black,transparent)]"></div>
        
        {/* Content */}
        <div className="relative z-10">
        {/* Hero Section */}
        <div className="relative overflow-hidden border-b border-slate-800">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10" />
          <div className="relative max-w-7xl mx-auto px-6 py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="inline-flex items-center space-x-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-6">
                <Book className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-blue-300">Documentation</span>
              </div>
              <h1 className="text-5xl sm:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                Fusion MCP Hub Documentation
              </h1>
              <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-8">
                Comprehensive guides, API references, and tutorials to help you build, deploy, and manage MCP servers
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href="#getting-started"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
                >
                  <Zap className="w-5 h-5" />
                  Quick Start
                </Link>
                <Link
                  href="/composition"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-colors border border-gray-700"
                >
                  <Workflow className="w-5 h-5" />
                  Try Composition
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-16">
          {/* Documentation Sections */}
          <div className="space-y-8 mb-16">
            {docSections.map((section, index) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              
              return (
                <motion.div
                  key={section.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  viewport={{ once: true }}
                  id={section.id}
                  className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden"
                >
                  <button
                    onClick={() => setActiveSection(isActive ? null : section.id)}
                    className="w-full flex items-center justify-between p-6 hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-lg bg-gradient-to-br ${section.color} bg-opacity-10`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-left">
                        <h2 className="text-2xl font-bold text-white mb-1">{section.title}</h2>
                        <p className="text-gray-400 text-sm">{section.description}</p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-6 h-6 text-gray-400 transition-transform ${
                        isActive ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-gray-800"
                      >
                        <div className="p-6 space-y-6">
                          {section.subsections.map((subsection, idx) => (
                            <div key={idx} className="space-y-3">
                              <h3 className="text-lg font-semibold text-blue-400 flex items-center gap-2">
                                <CheckCircle className="w-5 h-5" />
                                {subsection.title}
                              </h3>
                              <p className="text-gray-300 leading-relaxed pl-7">
                                {subsection.content}
                              </p>
                              
                              {'codeBlock' in subsection && subsection.codeBlock && (
                                <div className="pl-7">
                                  <div className="bg-gray-950 border border-gray-800 rounded-lg p-4 font-mono text-sm overflow-x-auto">
                                    <pre className="text-gray-300">
                                      <code>{subsection.codeBlock.code}</code>
                                    </pre>
                                  </div>
                                </div>
                              )}

                              {'links' in subsection && subsection.links && subsection.links.length > 0 && (
                                <div className="pl-7 flex flex-wrap gap-3">
                                  {subsection.links.map((link, linkIdx) => (
                                    <Link
                                      key={linkIdx}
                                      href={link.href}
                                      target={'external' in link && link.external ? "_blank" : undefined}
                                      rel={'external' in link && link.external ? "noopener noreferrer" : undefined}
                                      className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors group"
                                    >
                                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                      {link.name}
                                      {'external' in link && link.external && <ExternalLink className="w-3 h-3" />}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Resources Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <h2 className="text-3xl font-bold text-white mb-8 text-center">Additional Resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {resources.map((resource, index) => {
                const Icon = resource.icon;
                return (
                  <Link
                    key={index}
                    href={resource.href}
                    target={resource.external ? "_blank" : undefined}
                    rel={resource.external ? "noopener noreferrer" : undefined}
                    className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-blue-500/50 transition-all group"
                  >
                    <Icon className="w-8 h-8 text-blue-400 mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                      {resource.title}
                      {resource.external && <ExternalLink className="w-4 h-4 text-gray-500" />}
                    </h3>
                    <p className="text-gray-400 text-sm">{resource.description}</p>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-blue-800/30 rounded-2xl p-8 text-center"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Need Help?</h2>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Can&apos;t find what you&apos;re looking for? Visit our support center or join the community for help.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/support"
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
              >
                <Shield className="w-5 h-5" />
                Support Center
              </Link>
              <Link
                href="/community"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-colors border border-gray-700"
              >
                <Users className="w-5 h-5" />
                Join Community
              </Link>
            </div>
          </motion.div>
        </div>
        </div> {/* Close relative z-10 div */}
      </div>
      <Footer />
    </>
  );
}
