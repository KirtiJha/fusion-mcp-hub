"use client";

import { MotionDiv } from "@/lib/motion";
import {
  MessageCircle,
  BookOpen,
  HelpCircle,
  Zap,
  Bug,
  Lightbulb,
  Users,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export default function SupportPage() {
  const supportChannels = [
    {
      icon: MessageCircle,
      title: "Submit Feedback",
      description:
        "Share bugs, feature requests, questions, or general feedback directly through our feedback system",
      link: "/settings?tab=feedback",
      color: "from-blue-600 to-blue-800",
      external: false,
      badge: "Primary",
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
      icon: Users,
      title: "Community Hub",
      description: "Join discussions and get help from other developers",
      link: "/community",
      color: "from-green-600 to-green-800",
      external: false,
    },
  ];

  const feedbackTypes = [
    {
      icon: Bug,
      title: "Bug Reports",
      description: "Report issues or unexpected behavior",
      color: "text-red-400",
    },
    {
      icon: Lightbulb,
      title: "Feature Requests",
      description: "Suggest new features or improvements",
      color: "text-yellow-400",
    },
    {
      icon: HelpCircle,
      title: "Questions",
      description: "Ask for help or clarification",
      color: "text-blue-400",
    },
    {
      icon: Sparkles,
      title: "General Feedback",
      description: "Share your thoughts and ideas",
      color: "text-purple-400",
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
      question: "How do I use the CLI (fmcp)?",
      answer:
        'The Fusion MCP CLI (fmcp) manages both custom servers (full workflow: pull, push, config) and community servers (install and configure). Use commands like "fmcp server pull", "fmcp server push" for custom servers, or "fmcp community install", "fmcp community list" for pre-built integrations. See Documentation for full CLI reference.',
    },
    {
      question: "How do I report bugs or request features?",
      answer:
        "Use our feedback system by going to Settings → Feedback tab, or click the Submit Feedback button on this page. For community help, post in the Community Hub.",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10" />
        <div className="relative max-w-6xl mx-auto px-4 py-16">
          <MotionDiv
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
          </MotionDiv>
        </div>
      </div>

      {/* Support Channels */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-3xl font-bold text-white mb-8 flex items-center">
            <Zap className="w-8 h-8 mr-3 text-yellow-400" />
            Get in Touch
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {supportChannels.map((channel, index) => (
              <Link
                key={index}
                href={channel.link}
                target={channel.external ? "_blank" : undefined}
                rel={channel.external ? "noopener noreferrer" : undefined}
              >
                <MotionDiv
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
                    {channel.badge && (
                      <div className="absolute -top-2 -right-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                        {channel.badge}
                      </div>
                    )}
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
                </MotionDiv>
              </Link>
            ))}
          </div>
        </MotionDiv>

        {/* What Can You Submit Section */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-12"
        >
          <h2 className="text-3xl font-bold text-white mb-8 flex items-center">
            <MessageCircle className="w-8 h-8 mr-3 text-blue-400" />
            What Can You Submit?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {feedbackTypes.map((type, index) => (
              <MotionDiv
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all text-center"
              >
                <type.icon className={`w-12 h-12 mx-auto mb-4 ${type.color}`} />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {type.title}
                </h3>
                <p className="text-sm text-gray-400">{type.description}</p>
              </MotionDiv>
            ))}
          </div>
        </MotionDiv>

        {/* FAQ Section */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <h2 className="text-3xl font-bold text-white mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <MotionDiv
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 + index * 0.1 }}
                className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-slate-600 transition-all"
              >
                <h3 className="text-lg font-semibold text-white mb-3 flex items-start">
                  <HelpCircle className="w-5 h-5 mr-2 mt-0.5 text-blue-400 flex-shrink-0" />
                  {faq.question}
                </h3>
                <p className="text-gray-400 ml-7">{faq.answer}</p>
              </MotionDiv>
            ))}
          </div>
        </MotionDiv>

        {/* CTA Section */}
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
          className="mt-12 bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl p-8 text-center"
        >
          <h3 className="text-2xl font-bold text-white mb-4">
            Still Need Help?
          </h3>
          <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
            Share your feedback, report bugs, or request features through our
            feedback system. You can also browse our comprehensive documentation
            for guides and tutorials.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/settings?tab=feedback"
              className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Submit Feedback</span>
            </Link>
            <Link
              href="/docs"
              className="inline-flex items-center justify-center space-x-2 bg-slate-700 text-white px-6 py-3 rounded-lg hover:bg-slate-600 transition-all"
            >
              <BookOpen className="w-5 h-5" />
              <span>Browse Documentation</span>
            </Link>
          </div>
        </MotionDiv>
      </div>
    </div>
  );
}
