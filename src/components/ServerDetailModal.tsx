"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  X,
  ChevronLeft,
  Github,
  ExternalLink,
  Copy,
  Check,
  Code,
  FileText,
  Terminal,
  Settings,
  Zap,
  Database,
  Search,
  Play,
} from "lucide-react";
import type { MCPServer, SetupStep } from "@/types/community";
import ConnectionModeSelector from "./ConnectionModeSelector";

interface ServerDetailModalProps {
  server: MCPServer | null;
  isOpen: boolean;
  onClose: () => void;
}

// Category icons mapping
const categoryIcons = {
  "Salesforce Management": Zap,
  "Data Access": Database,
  "Vector Database": Search,
  Integration: Settings,
  Analytics: FileText,
  Development: Code,
};

// Tool category groupings for better organization
const getToolCategories = (
  tools: {
    name: string;
    description: string;
    parameters: string[];
    example?: string;
  }[]
) => {
  const categories: Record<string, typeof tools> = {
    "Core Operations": tools.filter(
      (t) =>
        t.name.includes("query") ||
        t.name.includes("dml") ||
        t.name.includes("core")
    ),
    Management: tools.filter(
      (t) =>
        t.name.includes("manage") ||
        t.name.includes("user") ||
        t.name.includes("field")
    ),
    "Data Operations": tools.filter(
      (t) =>
        t.name.includes("bulk") ||
        t.name.includes("export") ||
        t.name.includes("import") ||
        t.name.includes("data")
    ),
    Integration: tools.filter(
      (t) =>
        t.name.includes("platform") ||
        t.name.includes("connect") ||
        t.name.includes("api")
    ),
    Repository: tools.filter(
      (t) =>
        t.name.includes("File") ||
        t.name.includes("Directory") ||
        t.name.includes("Repository")
    ),
    "Search & Discovery": tools.filter(
      (t) =>
        t.name.includes("search") ||
        t.name.includes("rag") ||
        t.name.includes("connector")
    ),
    Other: [],
  };

  // Add remaining tools to 'Other' category
  const categorizedTools = new Set([
    ...categories["Core Operations"],
    ...categories["Management"],
    ...categories["Data Operations"],
    ...categories["Integration"],
    ...categories["Repository"],
    ...categories["Search & Discovery"],
  ]);

  categories["Other"] = tools.filter((t) => !categorizedTools.has(t));

  // Remove empty categories
  return Object.entries(categories).filter(
    ([, toolList]) => toolList.length > 0
  );
};

export default function ServerDetailModal({
  server,
  isOpen,
  onClose,
}: ServerDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "tools" | "setup">(
    "overview"
  );
  const [copiedStep, setCopiedStep] = useState<number | null>(null);

  if (!server) return null;

  const IconComponent =
    categoryIcons[server.category as keyof typeof categoryIcons] || Settings;
  const toolCategories = getToolCategories(server.tools);

  const copyToClipboard = async (text: string, stepIndex: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStep(stepIndex);
      setTimeout(() => setCopiedStep(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute right-0 top-0 h-full w-full max-w-5xl bg-slate-900 border-l border-slate-700 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-900/95 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-white"
                  aria-label="Go back"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${server.color} flex items-center justify-center text-white text-xl`}
                >
                  <IconComponent className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">
                    {server.name}
                  </h1>
                  <p className="text-slate-400">
                    {server.category} • v{server.version}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {server.githubUrl && (
                  <a
                    href={server.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-all duration-200 flex items-center gap-2"
                  >
                    <Github className="w-4 h-4" />
                    GitHub
                  </a>
                )}
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400 hover:text-white"
                  aria-label="Close modal"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-slate-700 bg-slate-900/95 backdrop-blur-sm">
              {[
                { key: "overview", label: "Overview", icon: FileText },
                {
                  key: "tools",
                  label: `Tools (${server.tools.length})`,
                  icon: Code,
                },
                { key: "setup", label: "Setup", icon: Terminal },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() =>
                    setActiveTab(tab.key as "overview" | "tools" | "setup")
                  }
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                    activeTab === tab.key
                      ? "text-blue-400 border-b-2 border-blue-400 bg-slate-800/50"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="h-full overflow-y-auto p-6 pb-32">
              {activeTab === "overview" && (
                <div className="space-y-8">
                  {/* Description */}
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-4">
                      About This Server
                    </h2>
                    <p className="text-slate-300 leading-relaxed text-lg">
                      {server.description}
                    </p>
                  </div>

                  {/* Server Information */}
                  <div className="p-6 bg-slate-800/30 rounded-2xl border border-slate-700/50">
                    <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                      <Settings className="w-5 h-5 text-blue-400" />
                      Server Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-slate-400 text-sm">Server ID</p>
                        <code className="text-cyan-400 font-mono text-sm bg-slate-700/50 px-2 py-1 rounded">
                          {server.id}
                        </code>
                      </div>
                      <div>
                        <p className="text-slate-400 text-sm">Language</p>
                        <p className="text-white font-medium">
                          {server.language}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                      <div className="flex items-center gap-3 mb-2">
                        <Code className="w-6 h-6 text-blue-400" />
                        <h3 className="font-semibold text-white">
                          Tools Available
                        </h3>
                      </div>
                      <div className="text-3xl font-bold text-blue-400 mb-1">
                        {server.tools.length}
                      </div>
                      <p className="text-slate-400 text-sm">
                        Specialized functions
                      </p>
                    </div>

                    <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                      <div className="flex items-center gap-3 mb-2">
                        <Play className="w-6 h-6 text-green-400" />
                        <h3 className="font-semibold text-white">Use Cases</h3>
                      </div>
                      <div className="text-3xl font-bold text-green-400 mb-1">
                        {server.useCases.length}
                      </div>
                      <p className="text-slate-400 text-sm">Common scenarios</p>
                    </div>

                    <div className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                      <div className="flex items-center gap-3 mb-2">
                        <Settings className="w-6 h-6 text-purple-400" />
                        <h3 className="font-semibold text-white">
                          Setup Steps
                        </h3>
                      </div>
                      <div className="text-3xl font-bold text-purple-400 mb-1">
                        {server.setupInstructions.length}
                      </div>
                      <p className="text-slate-400 text-sm">
                        Quick installation
                      </p>
                    </div>
                  </div>

                  {/* Features */}
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-6">
                      Key Features
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {server.features.map((feature: string, i: number) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex items-center gap-3 p-4 bg-slate-800/50 rounded-xl border border-slate-700/30 hover:border-slate-600/50 transition-colors"
                        >
                          <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></div>
                          <span className="text-slate-300">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Use Cases */}
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-6">
                      Use Cases
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {server.useCases.map((useCase: string, i: number) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="flex items-center gap-3 p-4 bg-slate-800/50 rounded-xl border border-slate-700/30 hover:border-slate-600/50 transition-colors"
                        >
                          <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0"></div>
                          <span className="text-slate-300">{useCase}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "tools" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                      Available Tools
                    </h2>
                    <p className="text-slate-400 mb-6">
                      This server provides {server.tools.length} specialized
                      tools organized by category.
                    </p>
                  </div>

                  {toolCategories.map(([categoryName, tools]) => (
                    <div key={categoryName} className="space-y-4">
                      <h3 className="text-xl font-bold text-white flex items-center gap-3">
                        <Code className="w-6 h-6 text-blue-400" />
                        {categoryName}
                        <span className="text-blue-400 text-lg">
                          ({tools.length})
                        </span>
                      </h3>
                      <div className="grid gap-4">
                        {tools.map((tool, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="p-6 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:border-slate-600/50 transition-colors"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <h4 className="font-mono text-blue-400 font-semibold text-lg">
                                {tool.name}
                              </h4>
                              <span className="text-xs text-slate-400 bg-slate-700/50 px-3 py-1 rounded-full">
                                {tool.parameters.length} parameters
                              </span>
                            </div>
                            <p className="text-slate-300 mb-4 leading-relaxed">
                              {tool.description}
                            </p>

                            {tool.parameters.length > 0 && (
                              <div className="mb-4">
                                <h5 className="text-sm font-semibold text-slate-400 mb-2">
                                  Parameters:
                                </h5>
                                <div className="flex flex-wrap gap-2">
                                  {tool.parameters.map(
                                    (param: string, j: number) => (
                                      <code
                                        key={j}
                                        className="px-2 py-1 bg-slate-700/50 rounded text-xs text-cyan-400"
                                      >
                                        {param}
                                      </code>
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                            {tool.example && (
                              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700/50">
                                <p className="text-xs text-slate-400 mb-2">
                                  Example:
                                </p>
                                <code className="text-sm text-green-400 break-all">
                                  {tool.example}
                                </code>
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "setup" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-2">
                      Setup Instructions
                    </h2>
                    <p className="text-slate-400 mb-6">
                      Follow these steps to install and configure the{" "}
                      {server.name}.
                    </p>
                  </div>

                  {/* Connection Mode Selection */}
                  {server.connectionModes && (
                    <div className="mb-8">
                      <ConnectionModeSelector server={server} />
                    </div>
                  )}

                  <div className="space-y-6">
                    {server.setupInstructions.map(
                      (step: SetupStep, i: number) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          className="relative"
                        >
                          <div className="flex items-start gap-6">
                            <div className="flex-shrink-0 w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                              {step.step}
                            </div>
                            <div className="flex-1">
                              <h3 className="font-bold text-white text-lg mb-2">
                                {step.title}
                              </h3>
                              <p className="text-slate-300 mb-4 leading-relaxed">
                                {step.description}
                              </p>
                              {step.code && (
                                <div className="relative bg-slate-900/80 rounded-xl p-4 border border-slate-700/50">
                                  <button
                                    onClick={() =>
                                      copyToClipboard(step.code!, i)
                                    }
                                    className="absolute top-4 right-4 p-2 hover:bg-slate-700 rounded-lg transition-colors"
                                  >
                                    {copiedStep === i ? (
                                      <Check className="w-5 h-5 text-green-400" />
                                    ) : (
                                      <Copy className="w-5 h-5 text-slate-400" />
                                    )}
                                  </button>
                                  <pre className="text-green-400 overflow-x-auto pr-12 font-mono">
                                    <code>{step.code}</code>
                                  </pre>
                                </div>
                              )}
                            </div>
                          </div>
                          {i < server.setupInstructions.length - 1 && (
                            <div className="absolute left-5 top-10 w-px h-12 bg-slate-700"></div>
                          )}
                        </motion.div>
                      )
                    )}
                  </div>

                  {/* GitHub Link */}
                  {server.githubUrl && (
                    <div className="pt-8 border-t border-slate-700">
                      <a
                        href={server.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-blue-500/25"
                      >
                        <Github className="w-5 h-5" />
                        View Source Code
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
