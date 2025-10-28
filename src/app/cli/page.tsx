"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MotionDiv } from "@/lib/motion";
import {
  Terminal,
  Download,
  CheckCircle,
  Zap,
  Settings,
  GitBranch,
  Package,
  Rocket,
  Shield,
  BookOpen,
  Copy,
  ExternalLink,
  ArrowRight,
  ChevronRight,
  Layers,
  Workflow,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";
import { CliLogo } from "@/components/CliLogo";
import { Button } from "@/components/ui/button";

export default function CliPage() {
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCommand(id);
    setTimeout(() => setCopiedCommand(null), 2000);
  };

  const features = [
    {
      icon: <Terminal className="w-8 h-8 text-green-500" />,
      title: "Command-Line Power",
      description:
        "Manage MCP servers directly from your terminal with intuitive commands and autocomplete support.",
      gradient: "from-green-500/10 to-emerald-500/10",
      borderColor: "border-green-500/20",
    },
    {
      icon: <GitBranch className="w-8 h-8 text-blue-500" />,
      title: "Version Control Ready",
      description:
        "Pull servers from the hub, modify locally, and push back. Perfect for Git-based workflows and CI/CD pipelines.",
      gradient: "from-blue-500/10 to-cyan-500/10",
      borderColor: "border-blue-500/20",
    },
    {
      icon: <Workflow className="w-8 h-8 text-purple-500" />,
      title: "Workspace Management",
      description:
        "Organize servers into workspaces, switch contexts seamlessly, and collaborate with your team.",
      gradient: "from-purple-500/10 to-pink-500/10",
      borderColor: "border-purple-500/20",
    },
    {
      icon: <Package className="w-8 h-8 text-orange-500" />,
      title: "Community Servers",
      description:
        "Browse, search, and install from 100+ community MCP servers. Filter by category, author, or functionality.",
      gradient: "from-orange-500/10 to-amber-500/10",
      borderColor: "border-orange-500/20",
    },
    {
      icon: <Settings className="w-8 h-8 text-indigo-500" />,
      title: "Multi-Client Support",
      description:
        "Configure for Claude Desktop, Copilot, or custom clients. Automatic config generation for all supported platforms.",
      gradient: "from-indigo-500/10 to-violet-500/10",
      borderColor: "border-indigo-500/20",
    },
    {
      icon: <Shield className="w-8 h-8 text-red-500" />,
      title: "Secure Authentication",
      description:
        "API token-based auth with secure credential storage. Works seamlessly with Fusion MCP Hub enterprise security.",
      gradient: "from-red-500/10 to-rose-500/10",
      borderColor: "border-red-500/20",
    },
  ];

  const quickStart = [
    {
      step: "1",
      title: "Install CLI",
      command: "npm install -g fusion-mcp-cli",
      description: "Install the CLI globally using npm",
      icon: <Download className="w-5 h-5" />,
    },
    {
      step: "2",
      title: "Authenticate",
      command: "fmcp auth login -u https://your-hub.com -t YOUR_TOKEN",
      description: "Connect to your Fusion MCP Hub instance",
      icon: <Shield className="w-5 h-5" />,
    },
    {
      step: "3",
      title: "Browse Servers",
      command: "fmcp community browse",
      description: "Explore available community servers",
      icon: <Package className="w-5 h-5" />,
    },
    {
      step: "4",
      title: "Install & Configure",
      command: "fmcp community install server-name --client claude",
      description: "Install a server and configure for your client",
      icon: <Rocket className="w-5 h-5" />,
    },
  ];

  const commands = [
    {
      category: "Authentication",
      icon: <Shield className="w-5 h-5 text-red-400" />,
      items: [
        { cmd: "fmcp auth login", desc: "Login to Fusion MCP Hub" },
        { cmd: "fmcp auth logout", desc: "Logout and clear credentials" },
        { cmd: "fmcp auth status", desc: "Check authentication status" },
      ],
    },
    {
      category: "Server Management",
      icon: <Layers className="w-5 h-5 text-blue-400" />,
      items: [
        { cmd: "fmcp server list", desc: "List your custom servers" },
        { cmd: "fmcp server pull <id>", desc: "Download server from hub" },
        { cmd: "fmcp server push <path>", desc: "Upload server to hub" },
        { cmd: "fmcp server delete <id>", desc: "Remove server from hub" },
      ],
    },
    {
      category: "Community Servers",
      icon: <Package className="w-5 h-5 text-orange-400" />,
      items: [
        { cmd: "fmcp community browse", desc: "List all community servers" },
        { cmd: "fmcp community search <query>", desc: "Search for servers" },
        { cmd: "fmcp community details <name>", desc: "View server details" },
        { cmd: "fmcp community install <name>", desc: "Install a server" },
        { cmd: "fmcp community installed", desc: "List installed servers" },
      ],
    },
    {
      category: "Configuration",
      icon: <Settings className="w-5 h-5 text-purple-400" />,
      items: [
        { cmd: "fmcp config add", desc: "Add server to client config" },
        { cmd: "fmcp config remove <name>", desc: "Remove from config" },
        { cmd: "fmcp config list", desc: "List configured servers" },
        { cmd: "fmcp config show", desc: "Display current config" },
      ],
    },
    {
      category: "Workspace",
      icon: <Workflow className="w-5 h-5 text-green-400" />,
      items: [
        { cmd: "fmcp workspace list", desc: "List your workspaces" },
        { cmd: "fmcp workspace switch <id>", desc: "Switch workspace context" },
        { cmd: "fmcp workspace current", desc: "Show current workspace" },
      ],
    },
  ];

  const useCases = [
    {
      title: "Development Workflow",
      description: "Pull servers from hub, test locally, push updates back",
      steps: [
        "Pull production server",
        "Modify and test locally",
        "Version control with Git",
        "Push updates to hub",
      ],
      icon: <GitBranch className="w-6 h-6 text-blue-500" />,
      gradient: "from-blue-600/20 to-cyan-600/20",
    },
    {
      title: "CI/CD Integration",
      description: "Automate server deployments in your build pipeline",
      steps: [
        "Install CLI in CI environment",
        "Authenticate with token",
        "Pull/push servers automatically",
        "Deploy to production",
      ],
      icon: <Rocket className="w-6 h-6 text-purple-500" />,
      gradient: "from-purple-600/20 to-pink-600/20",
    },
    {
      title: "Team Collaboration",
      description: "Share and sync servers across your development team",
      steps: [
        "Create team workspace",
        "Share servers via hub",
        "Sync configurations",
        "Collaborate in real-time",
      ],
      icon: <Workflow className="w-6 h-6 text-green-500" />,
      gradient: "from-green-600/20 to-emerald-600/20",
    },
  ];

  const stats = [
    { label: "NPM Downloads", value: "10K+", icon: <Download className="w-5 h-5" /> },
    { label: "Commands", value: "30+", icon: <Terminal className="w-5 h-5" /> },
    { label: "Supported Clients", value: "3", icon: <Settings className="w-5 h-5" /> },
    { label: "GitHub Stars", value: "500+", icon: <GitBranch className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-blue-500/5 to-purple-500/5" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-500/10 via-transparent to-transparent" />

        <div className="max-w-7xl mx-auto relative">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <CliLogo size="lg" animated={true} />
            </div>

            {/* Title */}
            <h1 className="text-5xl md:text-6xl font-black mb-6">
              <span className="text-white">Fusion MCP </span>
              <span className="text-gradient bg-gradient-to-r from-green-400 via-blue-500 to-purple-600">
                CLI
              </span>
            </h1>

            <p className="text-xl text-slate-300 mb-4 max-w-3xl mx-auto">
              Command-line power for managing MCP servers. Install, configure,
              and deploy with simple terminal commands.
            </p>

            <p className="text-sm text-slate-500 mb-8 font-mono">
              npm install -g fusion-mcp-cli
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white shadow-lg shadow-green-500/20"
              >
                <a
                  href="https://www.npmjs.com/package/fusion-mcp-cli"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Install CLI
                  <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-slate-700 hover:border-blue-500 hover:bg-slate-800/60"
              >
                <Link href="/docs">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Documentation
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-slate-700 hover:border-purple-500 hover:bg-slate-800/60"
              >
                <a
                  href="https://github.com/ibm/fusion-mcp-cli"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GitBranch className="w-5 h-5 mr-2" />
                  View on GitHub
                  <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </div>
          </MotionDiv>

          {/* Stats */}
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto"
          >
            {stats.map((stat, index) => (
              <div
                key={index}
                className="bg-slate-900/50 backdrop-blur-xl border border-slate-800/50 rounded-xl p-6 text-center hover:border-blue-500/50 transition-all duration-300"
              >
                <div className="flex justify-center mb-2 text-blue-400">
                  {stat.icon}
                </div>
                <div className="text-2xl font-bold text-white mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </MotionDiv>
        </div>
      </section>

      {/* Quick Start Section */}
      <section className="py-20 px-4 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Quick Start
            </h2>
            <p className="text-slate-400 text-lg">
              Get up and running in under 2 minutes
            </p>
          </MotionDiv>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickStart.map((item, index) => (
              <MotionDiv
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative"
              >
                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/50 rounded-xl p-6 hover:border-green-500/50 transition-all duration-300 h-full">
                  {/* Step number */}
                  <div className="absolute -top-3 -left-3 w-10 h-10 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg shadow-green-500/30">
                    {item.step}
                  </div>

                  <div className="flex items-center gap-3 mb-4 mt-2">
                    <div className="text-green-400">{item.icon}</div>
                    <h3 className="text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                  </div>

                  <div className="relative group mb-4">
                    <code className="block bg-slate-950/80 border border-slate-700 rounded-lg p-3 text-xs text-green-400 font-mono overflow-x-auto">
                      {item.command}
                    </code>
                    <button
                      onClick={() =>
                        copyToClipboard(item.command, `qs-${index}`)
                      }
                      className="absolute top-2 right-2 p-1.5 bg-slate-800 hover:bg-slate-700 rounded opacity-0 group-hover:opacity-100 transition-all duration-200"
                    >
                      {copiedCommand === `qs-${index}` ? (
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-slate-400">{item.description}</p>
                </div>

                {/* Connector line */}
                {index < quickStart.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2 z-10">
                    <ChevronRight className="w-6 h-6 text-slate-700" />
                  </div>
                )}
              </MotionDiv>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Powerful Features
            </h2>
            <p className="text-slate-400 text-lg">
              Everything you need for professional MCP server management
            </p>
          </MotionDiv>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <MotionDiv
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div
                  className={`h-full bg-gradient-to-br ${feature.gradient} backdrop-blur-xl border ${feature.borderColor} rounded-xl p-6 hover:scale-105 transition-all duration-300`}
                >
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-slate-400">{feature.description}</p>
                </div>
              </MotionDiv>
            ))}
          </div>
        </div>
      </section>

      {/* Command Reference Section */}
      <section className="py-20 px-4 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Command Reference
            </h2>
            <p className="text-slate-400 text-lg">
              Complete list of available CLI commands
            </p>
          </MotionDiv>

          <div className="grid md:grid-cols-2 gap-6">
            {commands.map((category, categoryIndex) => (
              <MotionDiv
                key={categoryIndex}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: categoryIndex * 0.1 }}
              >
                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/50 rounded-xl p-6 hover:border-blue-500/50 transition-all duration-300 h-full">
                  <div className="flex items-center gap-3 mb-4">
                    {category.icon}
                    <h3 className="text-xl font-semibold text-white">
                      {category.category}
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {category.items.map((item, itemIndex) => (
                      <div
                        key={itemIndex}
                        className="group flex items-start gap-3 p-3 bg-slate-950/50 rounded-lg hover:bg-slate-800/50 transition-all duration-200"
                      >
                        <Terminal className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <code className="text-sm text-green-400 font-mono block">
                            {item.cmd}
                          </code>
                          <p className="text-xs text-slate-500 mt-1">
                            {item.desc}
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            copyToClipboard(item.cmd, `cmd-${categoryIndex}-${itemIndex}`)
                          }
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded opacity-0 group-hover:opacity-100 transition-all duration-200 flex-shrink-0"
                        >
                          {copiedCommand ===
                          `cmd-${categoryIndex}-${itemIndex}` ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </MotionDiv>
            ))}
          </div>

          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-center mt-8"
          >
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-500/20"
            >
              <Link href="/docs">
                <BookOpen className="w-5 h-5 mr-2" />
                View Full Documentation
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </MotionDiv>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Common Use Cases
            </h2>
            <p className="text-slate-400 text-lg">
              See how teams use Fusion MCP CLI in real-world scenarios
            </p>
          </MotionDiv>

          <div className="grid md:grid-cols-3 gap-8">
            {useCases.map((useCase, index) => (
              <MotionDiv
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/50 rounded-xl p-6 hover:border-blue-500/50 transition-all duration-300 h-full">
                  <div
                    className={`w-16 h-16 bg-gradient-to-br ${useCase.gradient} rounded-xl flex items-center justify-center mb-4`}
                  >
                    {useCase.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    {useCase.title}
                  </h3>
                  <p className="text-slate-400 mb-4">{useCase.description}</p>
                  <ul className="space-y-2">
                    {useCase.steps.map((step, stepIndex) => (
                      <li
                        key={stepIndex}
                        className="flex items-center gap-2 text-sm text-slate-500"
                      >
                        <ChevronRight className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </MotionDiv>
            ))}
          </div>
        </div>
      </section>

      {/* Installation Section */}
      <section className="py-20 px-4 bg-slate-900/30">
        <div className="max-w-4xl mx-auto">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Installation
            </h2>
            <p className="text-slate-400 text-lg">
              Get started with a single command
            </p>
          </MotionDiv>

          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/50 rounded-xl p-8">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl opacity-20 blur group-hover:opacity-30 transition-opacity duration-300" />
                <div className="relative bg-slate-950/90 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-green-400" />
                      <span className="text-sm text-slate-400 font-mono">
                        Terminal
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          "npm install -g fusion-mcp-cli",
                          "install"
                        )
                      }
                      className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all duration-200"
                    >
                      {copiedCommand === "install" ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <span className="text-sm text-green-400">
                            Copied!
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-slate-400" />
                          <span className="text-sm text-slate-400">Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <code className="block text-lg text-green-400 font-mono">
                    $ npm install -g fusion-mcp-cli
                  </code>
                </div>
              </div>

              <div className="mt-8 p-6 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <div className="flex items-start gap-3">
                  <Zap className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="text-white font-semibold mb-2">
                      Requirements
                    </h4>
                    <ul className="space-y-1 text-sm text-slate-400">
                      <li>• Node.js 18+ and npm</li>
                      <li>• Fusion MCP Hub account with API token</li>
                      <li>
                        • Compatible with macOS, Linux, and Windows (WSL)
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-4 justify-center">
                <Button
                  asChild
                  size="lg"
                  className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white shadow-lg shadow-green-500/20"
                >
                  <a
                    href="https://www.npmjs.com/package/fusion-mcp-cli"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    View on NPM
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="border-slate-700 hover:border-blue-500 hover:bg-slate-800/60"
                >
                  <Link href="/docs">
                    <BookOpen className="w-5 h-5 mr-2" />
                    Read Documentation
                  </Link>
                </Button>
              </div>
            </div>
          </MotionDiv>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-gradient-to-br from-green-500/10 via-blue-500/10 to-purple-500/10 backdrop-blur-xl border border-slate-800/50 rounded-2xl p-12 text-center"
          >
            <div className="flex justify-center mb-6">
              <CliLogo size="lg" animated={true} />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto">
              Install the Fusion MCP CLI today and experience the power of
              command-line MCP server management. Perfect for developers,
              DevOps teams, and automation enthusiasts.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-500 hover:to-blue-500 text-white shadow-lg shadow-green-500/20"
              >
                <a
                  href="https://www.npmjs.com/package/fusion-mcp-cli"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Install Now
                  <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-slate-700 hover:border-purple-500 hover:bg-slate-800/60"
              >
                <a
                  href="https://github.com/ibm/fusion-mcp-cli"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GitBranch className="w-5 h-5 mr-2" />
                  View Source
                  <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </div>
          </MotionDiv>
        </div>
      </section>

      <Footer />
    </div>
  );
}
