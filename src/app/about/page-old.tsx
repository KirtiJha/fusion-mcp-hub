"use client";

import { motion } from "framer-motion";
import {
  Rocket,
  Users,
  Code,
  Zap,
  Target,
  Shield,
  Globe,
  Terminal,
  GitBranch,
  Upload,
  History,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";

export default function AboutPage() {
  const cliFeatures = [
    {
      icon: Terminal,
      title: "Powerful CLI",
      description: "Manage servers locally with our fmcp command-line tool",
      color: "from-blue-500 to-cyan-500",
      command: "npm install -g fusion-mcp-cli",
    },
    {
      icon: GitBranch,
      title: "Version Control",
      description: "Semantic versioning with --major, --minor, --patch flags",
      color: "from-purple-500 to-pink-500",
      command: "fmcp server push --major",
    },
    {
      icon: History,
      title: "History & Rollback",
      description: "Track changes and rollback to previous versions instantly",
      color: "from-green-500 to-emerald-500",
      command: "fmcp server rollback",
    },
    {
      icon: Upload,
      title: "Smart Sync",
      description: "Push local changes with progress tracking and validation",
      color: "from-orange-500 to-red-500",
      command: "fmcp server push -m 'Update'",
    },
  ];

  const platformFeatures = [
    {
      icon: Code,
      title: "Web UI & CLI",
      description:
        "Choose your workflow: intuitive web interface or powerful command-line tools",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description:
        "OAuth 2.0, API tokens, and comprehensive authentication for all access methods",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: Zap,
      title: "Real-time Development",
      description:
        "Pull servers locally, develop offline, and push changes with live progress",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: Globe,
      title: "Open Standards",
      description:
        "Built on Model Context Protocol for maximum compatibility with AI tools",
      color: "from-orange-500 to-red-500",
    },
  ];

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-950 text-white">
        {/* Hero Section */}
        <div className="relative overflow-hidden border-b border-slate-800">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10" />
          <div className="relative max-w-6xl mx-auto px-4 py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="inline-flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-6">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-purple-300">About Fusion MCP Hub</span>
              </div>
              <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
                The Developer-First MCP Platform
              </h1>
              <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
                Fusion MCP Hub bridges AI models and enterprise systems through the Model Context Protocol. 
                Manage your MCP servers with our <span className="text-blue-400 font-semibold">intuitive Web UI</span> or 
                powerful <span className="text-purple-400 font-semibold">fmcp CLI</span>—whatever fits your workflow.
              </p>
            </motion.div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-12">
          {/* Mission Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-20"
          >
            <div className="flex items-center space-x-3 mb-6">
              <Target className="w-8 h-8 text-blue-400" />
              <h2 className="text-4xl font-bold text-white">Our Mission</h2>
            </div>
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-xl p-8">
              <p className="text-lg text-gray-300 leading-relaxed mb-4">
                We believe developers should choose <strong className="text-white">how they work</strong>, not be forced into one interface. 
                Whether you prefer clicking buttons or typing commands, Fusion MCP Hub adapts to your style.
              </p>
              <p className="text-lg text-gray-300 leading-relaxed">
                By combining a <strong className="text-blue-400">modern web platform</strong> with a 
                <strong className="text-purple-400"> professional CLI tool</strong>, we enable seamless integration 
                with enterprise systems like Salesforce, GitHub, Milvus, and more—all while maintaining enterprise-grade security.
              </p>
            </div>
          </motion.div>

          {/* CLI Features Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-20"
          >
            <div className="flex items-center space-x-3 mb-8">
              <Terminal className="w-8 h-8 text-purple-400" />
              <h2 className="text-4xl font-bold text-white">Meet the fmcp CLI</h2>
            </div>
            <p className="text-lg text-gray-400 mb-8">
              Our command-line tool brings professional version control and local development to MCP servers.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cliFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="group relative overflow-hidden bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity`}
                  />
                  <div className="relative">
                    <div
                      className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${feature.color} mb-4`}
                    >
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-gray-400 mb-4">{feature.description}</p>
                    <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-3">
                      <code className="text-sm text-blue-400 font-mono">
                        $ {feature.command}
                      </code>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CLI Quick Start */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              className="mt-8 bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded-xl p-6"
            >
              <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                <Rocket className="w-5 h-5 text-purple-400" />
                <span>Get Started with CLI in 30 Seconds</span>
              </h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="bg-purple-500/20 text-purple-300 rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                    1
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3 flex-1">
                    <code className="text-sm text-green-400 font-mono">npm install -g fusion-mcp-cli</code>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-purple-500/20 text-purple-300 rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                    2
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3 flex-1">
                    <code className="text-sm text-green-400 font-mono">fmcp auth login</code>
                    <p className="text-xs text-gray-500 mt-1">Authenticate with your API token</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-purple-500/20 text-purple-300 rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                    3
                  </div>
                  <div className="bg-slate-900/60 border border-slate-700 rounded-lg p-3 flex-1">
                    <code className="text-sm text-green-400 font-mono">fmcp server list</code>
                    <p className="text-xs text-gray-500 mt-1">View all your servers</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Platform Features Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-20"
          >
            <h2 className="text-4xl font-bold text-white mb-8">Why Developers Choose Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {platformFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -4 }}
                  className="group relative overflow-hidden bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity`}
                  />
                  <div className="relative">
                    <div
                      className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${feature.color} mb-4`}
                    >
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-400">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Team Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="mb-20"
          >
            <div className="flex items-center space-x-3 mb-8">
              <Users className="w-8 h-8 text-blue-400" />
              <h2 className="text-4xl font-bold text-white">Built by Engineers, for Engineers</h2>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
              <p className="text-lg text-gray-300 mb-6 leading-relaxed">
                Fusion MCP Hub is designed, built, and maintained by dedicated engineering teams who understand 
                the real-world challenges of integrating AI into development workflows. We eat our own dog food—
                every feature is tested in production environments before release.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start space-x-3 p-4 bg-slate-700/30 rounded-lg">
                  <Code className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-white">Platform Engineering</div>
                    <div className="text-sm text-gray-400">Scalable infrastructure & real-time sync</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-4 bg-slate-700/30 rounded-lg">
                  <Shield className="w-5 h-5 text-purple-400 mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-white">Security & Compliance</div>
                    <div className="text-sm text-gray-400">Enterprise authentication & data protection</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-4 bg-slate-700/30 rounded-lg">
                  <Terminal className="w-5 h-5 text-green-400 mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-white">Developer Experience</div>
                    <div className="text-sm text-gray-400">CLI tools, documentation & support</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-4 bg-slate-700/30 rounded-lg">
                  <Zap className="w-5 h-5 text-orange-400 mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-white">AI Integration</div>
                    <div className="text-sm text-gray-400">Model Context Protocol & AI services</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl p-10 text-center"
          >
            <h3 className="text-3xl font-bold text-white mb-4">
              Ready to Accelerate Your AI Development?
            </h3>
            <p className="text-gray-300 mb-8 max-w-2xl mx-auto text-lg">
              Join developers worldwide using Fusion MCP Hub to integrate AI into their workflows—
              with both web and CLI tools at your fingertips.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/servers"
                className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-lg hover:shadow-xl hover:shadow-blue-500/30 transition-all text-lg font-semibold"
              >
                <Rocket className="w-5 h-5" />
                <span>Browse MCP Servers</span>
              </Link>
              <Link
                href="/"
                className="inline-flex items-center justify-center space-x-2 bg-slate-700 text-white px-8 py-4 rounded-lg hover:bg-slate-600 transition-all text-lg font-semibold"
              >
                <Terminal className="w-5 h-5" />
                <span>Install CLI Tool</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </>
  );
}
