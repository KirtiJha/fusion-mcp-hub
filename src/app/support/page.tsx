"use client";

import { motion } from "framer-motion";
import {
  Mail,
  MessageCircle,
  Github,
  BookOpen,
  HelpCircle,
  Zap,
} from "lucide-react";
import Link from "next/link";

export default function SupportPage() {
  const supportChannels = [
    {
      icon: Github,
      title: "GitHub Issues",
      description:
        "Report bugs, request features, or contribute to the project",
      link: "https://github.com/ibm/fusion-mcp-hub/issues",
      color: "from-gray-600 to-gray-800",
      external: true,
    },
    {
      icon: Mail,
      title: "Email Support",
      description: "Get help from our support team via email",
      link: "mailto:support@ibm.com",
      color: "from-blue-600 to-blue-800",
      external: false,
    },
    {
      icon: BookOpen,
      title: "Documentation",
      description: "Browse our comprehensive guides and tutorials",
      link: "/docs",
      color: "from-purple-600 to-purple-800",
      external: false,
    },
    {
      icon: MessageCircle,
      title: "Community Forum",
      description: "Join discussions with other developers",
      link: "/community",
      color: "from-green-600 to-green-800",
      external: false,
    },
  ];

  const faqs = [
    {
      question: "What is the Model Context Protocol (MCP)?",
      answer:
        "MCP is an open protocol that enables seamless integration between AI applications and data sources, allowing AI models to access and interact with various tools and services.",
    },
    {
      question: "How do I install an MCP server?",
      answer:
        "Browse available servers in the Servers section, select your desired server, and follow the configuration instructions. You can download the configuration file and add it to your AI tool (VS Code, Claude Desktop, etc.).",
    },
    {
      question: "Can I create my own custom MCP server?",
      answer:
        "Yes! Use our Custom Server Builder to select tools from multiple servers and create your own composed server. You can download it as a ready-to-use package.",
    },
    {
      question: "What authentication methods are supported?",
      answer:
        "We support GitHub OAuth for enterprise authentication. Additional authentication methods may be available depending on your organization's setup.",
    },
    {
      question: "How do I update my server configurations?",
      answer:
        "You can manage your servers from the Admin panel or the Custom Server management page. Download updated configuration files as needed.",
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
            <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-2 mb-6">
              <HelpCircle className="w-4 h-4 text-green-400" />
              <span className="text-sm text-green-300">Support</span>
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-transparent bg-clip-text">
              How Can We Help?
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto">
              Get the support you need to make the most of Fusion MCP Hub
            </p>
          </motion.div>
        </div>
      </div>

      {/* Support Channels */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-3xl font-bold text-white mb-8 flex items-center">
            <Zap className="w-8 h-8 mr-3 text-yellow-400" />
            Get in Touch
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            {supportChannels.map((channel, index) => (
              <motion.a
                key={index}
                href={channel.link}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                className="group relative overflow-hidden bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${channel.color} opacity-0 group-hover:opacity-10 transition-opacity`}
                />
                <div className="relative">
                  <div className="flex items-start space-x-4">
                    <div
                      className={`p-3 rounded-lg bg-gradient-to-br ${channel.color}`}
                    >
                      <channel.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors">
                        {channel.title}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {channel.description}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        </motion.div>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h2 className="text-3xl font-bold text-white mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all"
              >
                <h3 className="text-lg font-semibold text-white mb-3 flex items-start">
                  <HelpCircle className="w-5 h-5 mr-2 mt-0.5 text-blue-400 flex-shrink-0" />
                  {faq.question}
                </h3>
                <p className="text-gray-400 ml-7">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="mt-12 bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl p-8 text-center"
        >
          <h3 className="text-2xl font-bold text-white mb-4">
            Still Need Help?
          </h3>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Our documentation contains detailed guides, tutorials, and API
            references to help you get the most out of Fusion MCP Hub.
          </p>
          <Link
            href="/docs"
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all"
          >
            <BookOpen className="w-5 h-5" />
            <span>Browse Documentation</span>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
