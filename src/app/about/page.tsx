"use client";

import { motion } from "framer-motion";
import {
  Rocket,
  Users,
  Code,
  Zap,
  Target,
  Heart,
  Shield,
  Globe,
} from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  const stats = [
    { label: "MCP Servers", value: "15+", icon: Code },
    { label: "Tools Available", value: "150+", icon: Zap },
    { label: "Enterprise Users", value: "1000+", icon: Users },
    { label: "Uptime", value: "99.9%", icon: Shield },
  ];

  const values = [
    {
      icon: Rocket,
      title: "Innovation First",
      description:
        "We push the boundaries of what's possible with AI and automation",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Users,
      title: "Developer Focused",
      description:
        "Built by developers, for developers, with best practices in mind",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "Bank-grade security and compliance for peace of mind",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: Globe,
      title: "Open Standards",
      description:
        "Built on open protocols for maximum compatibility and flexibility",
      color: "from-orange-500 to-red-500",
    },
  ];

  const team = [
    { role: "AI Engineering", focus: "Model Context Protocol Integration" },
    { role: "Platform Engineering", focus: "Scalable Infrastructure" },
    { role: "Security", focus: "Enterprise Authentication & Compliance" },
    { role: "Developer Experience", focus: "Tools & Documentation" },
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
            <div className="inline-flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-6">
              <Heart className="w-4 h-4 text-purple-400" />
              <span className="text-sm text-purple-300">About Us</span>
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
              Empowering Developers with AI
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Fusion MCP Hub democratizes access to AI-powered development tools
              through the Model Context Protocol, enabling seamless integration
              with enterprise systems and AI services.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 text-center hover:border-slate-600 transition-all"
            >
              <stat.icon className="w-8 h-8 mx-auto mb-3 text-blue-400" />
              <div className="text-3xl font-bold text-white mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-gray-400">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Mission Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-16"
        >
          <div className="flex items-center space-x-3 mb-6">
            <Target className="w-8 h-8 text-blue-400" />
            <h2 className="text-3xl font-bold text-white">Our Mission</h2>
          </div>
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-xl p-8">
            <p className="text-lg text-gray-300 leading-relaxed mb-4">
              We believe that AI should be accessible, secure, and easy to
              integrate into development workflows. Fusion MCP Hub bridges the
              gap between powerful AI models and the tools developers use every
              day.
            </p>
            <p className="text-lg text-gray-300 leading-relaxed">
              By leveraging the Model Context Protocol, we enable seamless
              integration with enterprise systems like Salesforce, GitHub,
              Milvus, and more—all while maintaining the highest standards of
              security and compliance.
            </p>
          </div>
        </motion.div>

        {/* Values Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-white mb-8">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                className="group relative overflow-hidden bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${value.color} opacity-0 group-hover:opacity-10 transition-opacity`}
                />
                <div className="relative">
                  <div
                    className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${value.color} mb-4`}
                  >
                    <value.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors">
                    {value.title}
                  </h3>
                  <p className="text-gray-400">{value.description}</p>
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
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-white mb-8">Our Team</h2>
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8">
            <p className="text-gray-300 mb-6">
              Fusion MCP Hub is built and maintained by dedicated engineering
              teams:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {team.map((member, index) => (
                <div
                  key={index}
                  className="flex items-start space-x-3 p-4 bg-slate-700/30 rounded-lg"
                >
                  <Users className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-white">
                      {member.role}
                    </div>
                    <div className="text-sm text-gray-400">{member.focus}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl p-8 text-center"
        >
          <h3 className="text-2xl font-bold text-white mb-4">
            Ready to Get Started?
          </h3>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Join thousands of developers using Fusion MCP Hub to enhance their
            AI-powered development workflows.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/servers"
              className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all"
            >
              <Rocket className="w-5 h-5" />
              <span>Browse Servers</span>
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center justify-center space-x-2 bg-slate-700 text-white px-6 py-3 rounded-lg hover:bg-slate-600 transition-all"
            >
              <Code className="w-5 h-5" />
              <span>View Documentation</span>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
