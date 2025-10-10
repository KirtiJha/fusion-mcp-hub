"use client";

import { motion } from "framer-motion";
import {
  Book,
  Code,
  Zap,
  Server,
  GitBranch,
  Lock,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function DocsPage() {
  const sections = [
    {
      title: "Getting Started",
      icon: Zap,
      color: "from-yellow-500 to-orange-500",
      items: [
        { name: "Introduction to MCP", href: "#introduction" },
        { name: "Quick Start Guide", href: "#quickstart" },
        { name: "Installation & Setup", href: "#installation" },
        { name: "First Server Configuration", href: "#first-config" },
      ],
    },
    {
      title: "MCP Servers",
      icon: Server,
      color: "from-blue-500 to-cyan-500",
      items: [
        { name: "Browse Available Servers", href: "/servers" },
        { name: "Server Configuration", href: "#server-config" },
        { name: "Environment Variables", href: "#env-vars" },
        { name: "Connection Types", href: "#connection-types" },
      ],
    },
    {
      title: "Custom Servers",
      icon: Code,
      color: "from-purple-500 to-pink-500",
      items: [
        { name: "Creating Custom Servers", href: "/custom-server" },
        { name: "Server Builder Guide", href: "#builder-guide" },
        { name: "Tool Selection", href: "#tool-selection" },
        { name: "Package & Download", href: "#package-download" },
      ],
    },
    {
      title: "Server Composition",
      icon: GitBranch,
      color: "from-green-500 to-emerald-500",
      items: [
        { name: "Workflow Composition", href: "/composition" },
        { name: "Combining Servers", href: "#combining" },
        { name: "Conflict Resolution", href: "#conflicts" },
        { name: "Testing Compositions", href: "#testing" },
      ],
    },
    {
      title: "Authentication",
      icon: Lock,
      color: "from-red-500 to-rose-500",
      items: [
        { name: "GitHub Authentication", href: "#github-auth" },
        { name: "API Tokens", href: "#api-tokens" },
        { name: "Security Best Practices", href: "#security" },
        { name: "Enterprise SSO", href: "#sso" },
      ],
    },
    {
      title: "API Reference",
      icon: Book,
      color: "from-indigo-500 to-violet-500",
      items: [
        { name: "REST API Endpoints", href: "#rest-api" },
        { name: "MCP Protocol Spec", href: "#mcp-spec" },
        { name: "Tool Schemas", href: "#schemas" },
        { name: "Error Handling", href: "#errors" },
      ],
    },
  ];

  const quickLinks = [
    {
      name: "Model Context Protocol",
      href: "https://modelcontextprotocol.io",
      external: true,
    },
    {
      name: "GitHub Repository",
      href: "https://github.com/ibm/fusion-mcp-hub",
      external: true,
    },
    {
      name: "VS Code Extension",
      href: "https://marketplace.visualstudio.com/",
      external: true,
    },
    {
      name: "Claude Desktop",
      href: "https://claude.ai/download",
      external: true,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10" />
        <div className="relative max-w-6xl mx-auto px-4 py-16">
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
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
              Fusion MCP Hub Docs
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Everything you need to get started with Model Context Protocol
              servers, from basic setup to advanced server composition.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Documentation Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {sections.map((section, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all duration-300 group"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div
                  className={`p-3 rounded-lg bg-gradient-to-br ${section.color} bg-opacity-10`}
                >
                  <section.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                  {section.title}
                </h3>
              </div>
              <ul className="space-y-2">
                {section.items.map((item, idx) => (
                  <li key={idx}>
                    <Link
                      href={item.href}
                      className="text-sm text-gray-400 hover:text-white transition-colors flex items-center group/item"
                    >
                      <ArrowRight className="w-3 h-3 mr-2 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                      <span className="group-hover/item:translate-x-1 transition-transform">
                        {item.name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Quick Links Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-xl p-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <Zap className="w-6 h-6 mr-2 text-yellow-400" />
            Quick Links
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quickLinks.map((link, index) => (
              <a
                key={index}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg border border-slate-600/50 hover:border-blue-500/50 hover:bg-slate-700/50 transition-all group"
              >
                <span className="text-white group-hover:text-blue-400 transition-colors">
                  {link.name}
                </span>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
              </a>
            ))}
          </div>
        </motion.div>

        {/* Help Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center"
        >
          <h3 className="text-xl font-semibold text-white mb-4">
            Need More Help?
          </h3>
          <p className="text-gray-400 mb-6">
            Can&apos;t find what you&apos;re looking for? Reach out to our
            support team.
          </p>
          <Link
            href="/support"
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all"
          >
            <span>Contact Support</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
