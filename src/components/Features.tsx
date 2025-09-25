"use client";

import { motion } from "framer-motion";
import {
  Bot,
  Network,
  Zap,
  Code,
  GitBranch,
  Globe,
  ArrowRight,
  Layers,
  Puzzle,
  Workflow,
  LucideIcon,
} from "lucide-react";

interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  featured?: boolean;
  link?: string;
}

const features: Feature[] = [
  {
    title: "Smart Composition Engine",
    description:
      "Build intelligent workflows by combining multiple MCP servers with AI-powered compatibility analysis and built-in templates for common use cases.",
    icon: Workflow,
    color: "from-blue-500 to-purple-600",
    bgColor: "from-blue-500/20 to-purple-600/20",
    featured: true,
    link: "/composition",
  },
  {
    title: "Server Discovery",
    description:
      "Browse, search, and discover MCP servers from various sources. Find the perfect tools for your AI assistant with detailed documentation and compatibility information.",
    icon: Bot,
    color: "from-emerald-500 to-teal-600",
    bgColor: "from-emerald-500/20 to-teal-600/20",
  },
  {
    title: "Connection Manager",
    description:
      "Easy configuration and management of MCP server connections. Test servers before integration and manage multiple connections with a unified interface.",
    icon: Network,
    color: "from-purple-500 to-pink-600",
    bgColor: "from-purple-500/20 to-pink-600/20",
  },
  {
    title: "Custom Servers",
    description:
      "Add and manage your own custom MCP servers. Perfect for organizations with internal tools and proprietary systems that need AI integration.",
    icon: Code,
    color: "from-orange-500 to-red-600",
    bgColor: "from-orange-500/20 to-red-600/20",
  },
  {
    title: "Community Hub",
    description:
      "Connect with other developers, share servers, and collaborate on MCP integrations. Discover community-contributed servers and best practices.",
    icon: Globe,
    color: "from-cyan-500 to-blue-600",
    bgColor: "from-cyan-500/20 to-blue-600/20",
  },
  {
    title: "Testing Interface",
    description:
      "Interactive testing tools to validate server functionality, test tool calls, and debug connections before deploying to production environments.",
    icon: Zap,
    color: "from-yellow-500 to-orange-600",
    bgColor: "from-yellow-500/20 to-orange-600/20",
  },
];

export default function Features() {
  return (
    <section className="relative py-24 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
        {/* Animated Grid */}
        <div className="absolute inset-0 opacity-20">
          <motion.div
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              repeatType: "reverse",
            }}
            className="w-full h-full bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10"
            style={{
              backgroundImage: `
                radial-gradient(circle at 25% 25%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
                radial-gradient(circle at 75% 75%, rgba(255, 119, 198, 0.3) 0%, transparent 50%)
              `,
            }}
          />
        </div>

        {/* Floating Particles */}
        <div className="absolute inset-0">
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-blue-400 rounded-full"
              initial={{
                x: Math.random() * 1920,
                y: Math.random() * 1080,
                opacity: 0,
              }}
              animate={{
                y: [null, Math.random() * 1080],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                delay: Math.random() * 10,
              }}
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-blue-300 text-sm font-medium mb-4"
          >
            <Puzzle className="w-4 h-4" />
            Powerful Features
          </motion.div>

          <h2 className="text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent mb-6">
            Everything you need for{" "}
            <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              MCP Integration
            </span>
          </h2>

          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Streamline your AI assistant development with our comprehensive
            suite of tools designed for seamless Model Context Protocol
            integration.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group relative"
            >
              {/* Conditional wrapper for link */}
              {feature.link ? (
                <a
                  href={feature.link}
                  className="block h-full"
                  title={`Try ${feature.title}`}
                >
                  <FeatureCard feature={feature} />
                </a>
              ) : (
                <FeatureCard feature={feature} />
              )}
            </motion.div>
          ))}
        </div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <div className="inline-flex items-center justify-center space-x-8 p-8 glass-effect rounded-2xl shadow-2xl backdrop-blur-xl">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3"
            >
              <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                50+ MCP Servers
              </span>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3"
            >
              <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl">
                <GitBranch className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Open Source</span>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-3"
            >
              <div className="p-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                Production Ready
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// Feature Card Component
function FeatureCard({ feature }: { feature: Feature }) {
  return (
    <div className="relative h-full">
      {/* Glow Effect */}
      <div
        className={`absolute -inset-1 bg-gradient-to-r ${feature.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-30 transition-all duration-500`}
      ></div>

      {/* Main Card */}
      <div
        className={`relative glass-effect rounded-2xl shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 overflow-hidden group-hover:transform group-hover:scale-[1.02] h-full ${
          feature.featured ? "ring-2 ring-blue-400/30" : ""
        }`}
      >
        {/* Featured Badge */}
        {feature.featured && (
          <div className="absolute top-4 right-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1 rounded-full text-xs font-medium">
            New
          </div>
        )}

        {/* Background Gradient */}
        <div
          className={`absolute inset-0 bg-gradient-to-br ${feature.bgColor} opacity-50`}
        ></div>

        {/* Content */}
        <div className="relative z-10 p-8">
          {/* Icon */}
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ duration: 0.3 }}
            className={`inline-flex p-4 rounded-2xl bg-gradient-to-r ${feature.color} mb-6 shadow-2xl`}
          >
            <feature.icon className="w-8 h-8 text-white" />
          </motion.div>

          {/* Title */}
          <h3 className="text-xl font-bold text-white mb-3 group-hover:text-white transition-colors">
            {feature.title}
          </h3>

          {/* Description */}
          <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
            {feature.description}
          </p>

          {/* Action Link */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className={`inline-flex items-center ${
              feature.link
                ? "text-blue-400 hover:text-blue-300"
                : "text-gray-300 hover:text-white"
            } transition-all duration-300 group/link mt-4`}
          >
            <span className="font-medium">
              {feature.link ? "Try now" : "Learn more"}
            </span>
            <motion.div whileHover={{ x: 5 }} transition={{ duration: 0.2 }}>
              <ArrowRight
                className={`w-4 h-4 ml-2 ${
                  feature.link
                    ? "group-hover/link:text-blue-300"
                    : "group-hover/link:text-white"
                } transition-colors`}
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
