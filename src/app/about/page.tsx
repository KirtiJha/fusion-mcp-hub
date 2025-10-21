"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Zap,
  CheckCircle,
  Terminal,
  Workflow,
  Brain,
  Shield,
  Users,
  Rocket,
  Code,
  Globe,
  Layers,
  Download,
  GitBranch,
  Upload,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";

export default function AboutPage() {
  const features = [
    {
      icon: <Brain className="w-8 h-8 text-purple-500" />,
      title: "Smart Composition Engine",
      description:
        "AI-powered workflow analysis that understands your needs in natural language and recommends optimal server combinations.",
    },
    {
      icon: <Code className="w-8 h-8 text-blue-500" />,
      title: "Custom Server Builder",
      description:
        "Create personalized MCP servers in minutes by selecting from 238+ tools across multiple categories and protocols.",
    },
    {
      icon: <CheckCircle className="w-8 h-8 text-green-500" />,
      title: "Configuration Validation",
      description:
        "Ensure your servers are properly configured with drag-and-drop upload, paste JSON, and intelligent validation.",
    },
    {
      icon: <Terminal className="w-8 h-8 text-orange-500" />,
      title: "CLI Tool (fmcp)",
      description:
        "Manage servers from the command line with pull/push workflows, version control, and automated deployments.",
    },
    {
      icon: <Workflow className="w-8 h-8 text-cyan-500" />,
      title: "Workflow Templates",
      description:
        "Pre-built templates for common scenarios like CRM operations, data analysis, and content management.",
    },
    {
      icon: <Shield className="w-8 h-8 text-red-500" />,
      title: "Enterprise Security",
      description:
        "Built-in authentication, API token management, role-based access control, and secure data handling.",
    },
  ];

  const stats = [
    { label: "Pre-built Servers", value: "9+", color: "text-blue-600" },
    { label: "Available Tools", value: "238+", color: "text-purple-600" },
    { label: "Protocols Supported", value: "2", color: "text-green-600" },
    { label: "Active Integrations", value: "10+", color: "text-orange-600" },
  ];

  const capabilities = [
    {
      category: "Enterprise Integration",
      items: [
        "Salesforce API (151 tools)",
        "Atlassian Suite (27 tools)",
        "Box Cloud Storage (42 tools)",
        "Custom Business Operations",
      ],
    },
    {
      category: "Development Tools",
      items: [
        "IBM Carbon Design System",
        "Vector Databases (Milvus)",
        "DevOps Automation",
        "AI/ML Workflows",
      ],
    },
    {
      category: "Developer Experience",
      items: [
        "Web UI for visual composition",
        "CLI for automation & CI/CD",
        "Real-time testing & preview",
        "One-click deployments",
      ],
    },
  ];

  const cliFeatures = [
    {
      icon: Terminal,
      title: "Pull & Push Workflow",
      description:
        "Download servers locally, edit with your IDE, and push changes back with version control.",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: GitBranch,
      title: "Semantic Versioning",
      description:
        "Automatic version bumping with --major, --minor, and --patch flags for proper release management.",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: Upload,
      title: "Progress Tracking",
      description:
        "Real-time upload progress with file size display and percentage completion indicators.",
      color: "from-orange-500 to-red-500",
    },
  ];

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-950 pt-16 relative">
        {/* Grid Pattern Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.05)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,black,transparent)]"></div>
        {/* Content */}
        <div className="relative z-10">
          {/* Hero Section */}
          <div className="relative overflow-hidden border-b border-slate-800">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10" />
            <div className="relative max-w-7xl mx-auto px-6 py-24 sm:py-32">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center"
              >
                <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-2 mb-6">
                  <Zap className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-medium text-blue-300">
                    Model Context Protocol Platform
                  </span>
                </div>
                <h1 className="text-5xl sm:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                  Fusion MCP Hub
                </h1>
                <p className="text-xl sm:text-2xl text-gray-300 max-w-3xl mx-auto mb-8">
                  The Universal Platform for AI-Powered Development
                </p>
                <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                  Transform your development workflow with a comprehensive MCP
                  hub that unifies AI agents, enterprise tools, and custom
                  integrations.
                </p>
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16"
              >
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 text-center border border-gray-800"
                  >
                    <div
                      className={`text-4xl font-bold mb-2 ${stat.color.replace(
                        "600",
                        "400"
                      )}`}
                    >
                      {stat.value}
                    </div>
                    <div className="text-gray-400 text-sm">{stat.label}</div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Mission Section */}
          <div className="max-w-7xl mx-auto px-6 py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold text-white mb-4">
                What is Fusion MCP Hub?
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto mb-6"></div>
              <p className="text-xl text-gray-300 max-w-3xl mx-auto">
                Fusion MCP Hub is a comprehensive platform for building,
                deploying, and managing Model Context Protocol (MCP) servers. It
                provides both a visual web interface and a powerful CLI tool for
                developers who need AI-powered workflows.
              </p>
            </motion.div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group bg-gray-900 rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-800"
                >
                  <div className="mb-4 transform group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400">{feature.description}</p>
                </motion.div>
              ))}
            </div>

            {/* Capabilities Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-blue-900/30 to-purple-900/30 rounded-3xl p-12 text-white mb-20 border border-blue-800/30"
            >
              <h2 className="text-3xl font-bold mb-12 text-center">
                Platform Capabilities
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {capabilities.map((cap, index) => (
                  <div key={index} className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Layers className="w-5 h-5 text-blue-400" />
                      <h3 className="text-xl font-semibold text-blue-300">
                        {cap.category}
                      </h3>
                    </div>
                    <ul className="space-y-2">
                      {cap.items.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-gray-300"
                        >
                          <CheckCircle className="w-4 h-4 text-green-400 mt-1 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* CLI Features Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-20"
            >
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-white mb-4">
                  <Terminal className="inline-block w-8 h-8 mr-2 text-blue-400" />
                  Command Line Interface (fmcp)
                </h2>
                <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                  For developers who prefer the terminal, our CLI tool provides
                  full automation capabilities
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {cliFeatures.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      viewport={{ once: true }}
                      className="bg-gray-900 rounded-xl p-6 shadow-sm hover:shadow-lg transition-all border border-gray-800"
                    >
                      <div
                        className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${feature.color} mb-4`}
                      >
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {feature.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              {/* CLI Quick Start */}
              <div className="bg-gray-800 rounded-2xl p-8 text-white border border-gray-700">
                <h3 className="text-xl font-semibold mb-4">
                  Quick Start with CLI
                </h3>
                <div className="space-y-3 font-mono text-sm">
                  <div className="flex items-start gap-3">
                    <span className="text-blue-400">$</span>
                    <code>fmcp auth login</code>
                    <span className="text-gray-500 ml-auto">
                      # Authenticate with API token
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-blue-400">$</span>
                    <code>fmcp server pull &lt;id&gt;</code>
                    <span className="text-gray-500 ml-auto">
                      # Download server locally
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-blue-400">$</span>
                    <code>
                      fmcp server push &lt;id&gt; --minor -m &quot;Add new
                      feature&quot;
                    </code>
                    <span className="text-gray-500 ml-auto hidden md:block">
                      # Push with version bump
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* How It Works */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="mb-20"
            >
              <h2 className="text-3xl font-bold text-white mb-12 text-center">
                How It Works
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-900/50 text-blue-300 text-2xl font-bold mb-4 border-2 border-blue-500">
                    1
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    Choose Your Method
                  </h3>
                  <p className="text-gray-400">
                    Use the web UI for visual composition or the CLI (fmcp) for
                    automation and CI/CD workflows.
                  </p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-900/50 text-purple-300 text-2xl font-bold mb-4 border-2 border-purple-500">
                    2
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    Build & Configure
                  </h3>
                  <p className="text-gray-400">
                    Select from 238+ tools, compose workflows, and validate
                    configurations with intelligent suggestions.
                  </p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-900/50 text-green-300 text-2xl font-bold mb-4 border-2 border-green-500">
                    3
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    Deploy & Manage
                  </h3>
                  <p className="text-gray-400">
                    Download packages, deploy to cloud, and manage versions with
                    built-in rollback and history tracking.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Use Cases */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 rounded-3xl p-12 mb-20 border border-blue-800/30"
            >
              <h2 className="text-3xl font-bold text-white mb-8 text-center">
                Perfect For
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-800">
                  <Users className="w-8 h-8 text-blue-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Enterprise Teams
                  </h3>
                  <p className="text-gray-400">
                    Build custom integrations with Salesforce, Atlassian, and
                    other enterprise tools for AI-powered workflows.
                  </p>
                </div>
                <div className="bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-800">
                  <Rocket className="w-8 h-8 text-purple-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Startups & Scale-ups
                  </h3>
                  <p className="text-gray-400">
                    Rapidly prototype and deploy AI agents with pre-built
                    templates and smart composition engine.
                  </p>
                </div>
                <div className="bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-800">
                  <Code className="w-8 h-8 text-green-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    Developers
                  </h3>
                  <p className="text-gray-400">
                    Use CLI tools for local development, version control, and
                    automated deployments in CI/CD pipelines.
                  </p>
                </div>
                <div className="bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-800">
                  <Globe className="w-8 h-8 text-orange-400 mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">
                    AI Researchers
                  </h3>
                  <p className="text-gray-400">
                    Experiment with vector databases, ML workflows, and custom
                    AI tools in a flexible environment.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Technology Stack */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <h2 className="text-3xl font-bold text-white mb-8">
                Built With Modern Technology
              </h2>
              <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-300">
                <span className="px-4 py-2 bg-gray-900 rounded-full shadow-sm border border-gray-800">
                  Next.js 15
                </span>
                <span className="px-4 py-2 bg-gray-900 rounded-full shadow-sm border border-gray-800">
                  TypeScript
                </span>
                <span className="px-4 py-2 bg-gray-900 rounded-full shadow-sm border border-gray-800">
                  Tailwind CSS
                </span>
                <span className="px-4 py-2 bg-gray-900 rounded-full shadow-sm border border-gray-800">
                  MongoDB
                </span>
                <span className="px-4 py-2 bg-gray-900 rounded-full shadow-sm border border-gray-800">
                  NextAuth.js
                </span>
                <span className="px-4 py-2 bg-gray-900 rounded-full shadow-sm border border-gray-800">
                  Vercel
                </span>
                <span className="px-4 py-2 bg-gray-900 rounded-full shadow-sm border border-gray-800">
                  Framer Motion
                </span>
                <span className="px-4 py-2 bg-gray-900 rounded-full shadow-sm border border-gray-800">
                  Node.js
                </span>
              </div>
            </motion.div>
          </div>

          {/* Footer CTA */}
          <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border-t border-gray-800">
            <div className="max-w-7xl mx-auto px-6 py-16 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                viewport={{ once: true }}
              >
                <h2 className="text-3xl font-bold text-white mb-4">
                  Ready to Get Started?
                </h2>
                <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
                  Explore the platform, build your first server, or dive into
                  the CLI for advanced workflows.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Link
                    href="/composition"
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors inline-flex items-center gap-2"
                  >
                    <Rocket className="w-5 h-5" />
                    Start Building
                  </Link>
                  <Link
                    href="/docs"
                    className="px-8 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors border border-gray-700 inline-flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    View Documentation
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>{" "}
        {/* Close relative z-10 div */}
      </div>
      <Footer />
    </>
  );
}
