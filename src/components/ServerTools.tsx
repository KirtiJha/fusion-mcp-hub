"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  Code,
  Hash,
} from "lucide-react";
import { useState } from "react";
import type { MCPServer, Tool } from "@/types/community";

interface ServerToolsProps {
  server: MCPServer;
}

export default function ServerTools({ server }: ServerToolsProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [expandedTool, setExpandedTool] = useState<string | null>(null);

  // Group tools by category
  const toolCategories = {
    Core: server.tools.filter(
      (t: Tool) =>
        t.name.includes("query") ||
        t.name.includes("dml") ||
        t.name.includes("core")
    ),
    Management: server.tools.filter(
      (t: Tool) =>
        t.name.includes("manage") ||
        t.name.includes("user") ||
        t.name.includes("field")
    ),
    Data: server.tools.filter(
      (t: Tool) =>
        t.name.includes("bulk") ||
        t.name.includes("export") ||
        t.name.includes("import") ||
        t.name.includes("data")
    ),
    Integration: server.tools.filter(
      (t: Tool) =>
        t.name.includes("platform") ||
        t.name.includes("connect") ||
        t.name.includes("api")
    ),
    Other: server.tools.filter(
      (t: Tool) =>
        !t.name.includes("query") &&
        !t.name.includes("dml") &&
        !t.name.includes("core") &&
        !t.name.includes("manage") &&
        !t.name.includes("user") &&
        !t.name.includes("field") &&
        !t.name.includes("bulk") &&
        !t.name.includes("export") &&
        !t.name.includes("import") &&
        !t.name.includes("data") &&
        !t.name.includes("platform") &&
        !t.name.includes("connect") &&
        !t.name.includes("api")
    ),
  };

  const categories = [
    "all",
    ...Object.keys(toolCategories).filter(
      (cat) => toolCategories[cat as keyof typeof toolCategories].length > 0
    ),
  ];

  const filteredTools =
    selectedCategory === "all"
      ? server.tools.filter(
          (tool: Tool) =>
            tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tool.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : toolCategories[selectedCategory as keyof typeof toolCategories].filter(
          (tool: Tool) =>
            tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tool.description.toLowerCase().includes(searchTerm.toLowerCase())
        );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto px-6 py-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3">
            <h2 className="text-lg font-semibold text-white">API Reference</h2>
            <span className="px-2 py-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-400 text-xs rounded-full shadow-lg backdrop-blur-sm">
              {filteredTools.length} / {server.tools.length} tools
            </span>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40 w-4 h-4" />
            <input
              type="text"
              placeholder="Search tools..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-800/50 backdrop-blur-sm rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-slate-800/70 transition-all shadow-lg text-sm"
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-white/60" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            title="Filter tools by category"
            className="bg-slate-800/50 backdrop-blur-sm rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 shadow-lg"
          >
            {categories.map((category) => (
              <option key={category} value={category} className="bg-gray-900">
                {category === "all" ? "All Categories" : category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tools List */}
      <div className="space-y-2">
        {filteredTools.map((tool: Tool, index: number) => (
          <motion.div
            key={tool.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.02 }}
            className="rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl overflow-hidden hover:shadow-blue-500/10 hover:from-slate-800/60 hover:to-slate-900/60 transition-all duration-300"
          >
            {/* Tool Header */}
            <button
              onClick={() =>
                setExpandedTool(expandedTool === tool.name ? null : tool.name)
              }
              className="w-full p-4 text-left hover:bg-gradient-to-r hover:from-blue-500/5 hover:to-purple-500/5 transition-all duration-200 flex items-center justify-between group"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors text-sm">
                    {tool.name}
                  </h3>
                  <div className="px-2 py-0.5 bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-400 text-xs rounded-full backdrop-blur-sm shadow-lg">
                    Tool
                  </div>
                </div>
                <p className="text-white/70 text-xs leading-relaxed line-clamp-2">
                  {tool.description}
                </p>
              </div>
              <div className="ml-4 flex-shrink-0">
                {expandedTool === tool.name ? (
                  <ChevronDown className="w-4 h-4 text-white/60 group-hover:text-blue-400 transition-colors" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-white/60 group-hover:text-blue-400 transition-colors" />
                )}
              </div>
            </button>

            {/* Expanded Content */}
            <AnimatePresence>
              {expandedTool === tool.name && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="bg-gradient-to-r from-slate-900/50 to-slate-800/50 backdrop-blur-sm"
                >
                  <div className="p-4 bg-black/10">
                    {/* Parameters Section */}
                    <div className="mb-4">
                      <h4 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                        <Code className="w-4 h-4 text-blue-400" />
                        Parameters
                      </h4>

                      {/* Mock parameters - you can extend this based on your data structure */}
                      <div className="space-y-3">
                        {/* Example parameter for database tools */}
                        {tool.name.includes("list") && (
                          <div className="bg-gradient-to-r from-slate-800/60 to-slate-900/60 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-orange-400 font-mono text-xs font-semibold">
                                schemas
                              </span>
                              <div className="flex items-center gap-1">
                                <span className="px-2 py-0.5 bg-gradient-to-r from-orange-500/20 to-orange-600/20 text-orange-400 text-xs rounded-full shadow-sm">
                                  array
                                </span>
                              </div>
                            </div>
                            <p className="text-white/80 text-xs">
                              List of schemas to include. Defaults to all
                              schemas.
                            </p>
                          </div>
                        )}

                        {/* Example parameter for query tools */}
                        {tool.name.includes("query") && (
                          <>
                            <div className="bg-gradient-to-r from-slate-800/60 to-slate-900/60 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-blue-400 font-mono text-xs font-semibold">
                                  query
                                </span>
                                <div className="flex items-center gap-1">
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-400 text-xs rounded-full shadow-sm">
                                    string
                                  </span>
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-400 text-xs rounded-full shadow-sm">
                                    required
                                  </span>
                                </div>
                              </div>
                              <p className="text-white/80 text-xs">
                                The SQL query to execute against the database.
                              </p>
                            </div>
                            <div className="bg-gradient-to-r from-slate-800/60 to-slate-900/60 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-green-400 font-mono text-xs font-semibold">
                                  limit
                                </span>
                                <div className="flex items-center gap-1">
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-400 text-xs rounded-full shadow-sm">
                                    number
                                  </span>
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-400 text-xs rounded-full shadow-sm">
                                    optional
                                  </span>
                                </div>
                              </div>
                              <p className="text-white/80 text-xs">
                                Maximum number of rows to return. Default is
                                100.
                              </p>
                            </div>
                          </>
                        )}

                        {/* Example parameter for management tools */}
                        {tool.name.includes("manage") && (
                          <>
                            <div className="bg-gradient-to-r from-slate-800/60 to-slate-900/60 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-purple-400 font-mono text-xs font-semibold">
                                  operation
                                </span>
                                <div className="flex items-center gap-1">
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-400 text-xs rounded-full shadow-sm">
                                    enum
                                  </span>
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-400 text-xs rounded-full shadow-sm">
                                    required
                                  </span>
                                </div>
                              </div>
                              <p className="text-white/80 text-xs">
                                The operation to perform: create, update,
                                delete, or list.
                              </p>
                            </div>
                            <div className="bg-gradient-to-r from-slate-800/60 to-slate-900/60 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-yellow-400 font-mono text-xs font-semibold">
                                  options
                                </span>
                                <div className="flex items-center gap-1">
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 text-yellow-400 text-xs rounded-full shadow-sm">
                                    object
                                  </span>
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-400 text-xs rounded-full shadow-sm">
                                    optional
                                  </span>
                                </div>
                              </div>
                              <p className="text-white/80 text-xs">
                                Additional configuration options for the
                                operation.
                              </p>
                            </div>
                          </>
                        )}

                        {/* Default parameters for other tools */}
                        {!tool.name.includes("list") &&
                          !tool.name.includes("query") &&
                          !tool.name.includes("manage") && (
                            <div className="bg-gradient-to-r from-slate-800/60 to-slate-900/60 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-cyan-400 font-mono text-xs font-semibold">
                                  config
                                </span>
                                <div className="flex items-center gap-1">
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-cyan-500/20 to-cyan-600/20 text-cyan-400 text-xs rounded-full shadow-sm">
                                    object
                                  </span>
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-400 text-xs rounded-full shadow-sm">
                                    optional
                                  </span>
                                </div>
                              </div>
                              <p className="text-white/80 text-xs">
                                Configuration options for this tool.
                              </p>
                            </div>
                          )}
                      </div>
                    </div>

                    {/* Usage Example */}
                    <div>
                      <h4 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                        <Hash className="w-4 h-4 text-blue-400" />
                        Usage Example
                      </h4>
                      <div className="bg-gradient-to-br from-gray-900/80 to-slate-900/80 backdrop-blur-sm rounded-xl p-3 shadow-2xl">
                        <pre className="text-xs text-white/90 font-mono overflow-x-auto">
                          {tool.name.includes("list") &&
                            `{
  "tool": "${tool.name}",
  "parameters": {
    "schemas": ["public", "auth"]
  }
}`}
                          {tool.name.includes("query") &&
                            `{
  "tool": "${tool.name}",
  "parameters": {
    "query": "SELECT * FROM users LIMIT 10",
    "limit": 10
  }
}`}
                          {tool.name.includes("manage") &&
                            `{
  "tool": "${tool.name}",
  "parameters": {
    "operation": "create",
    "options": {
      "name": "example_item"
    }
  }
}`}
                          {!tool.name.includes("list") &&
                            !tool.name.includes("query") &&
                            !tool.name.includes("manage") &&
                            `{
  "tool": "${tool.name}",
  "parameters": {
    "config": {}
  }
}`}
                        </pre>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {filteredTools.length === 0 && (
        <div className="text-center py-12">
          <div className="text-white/40 mb-2">No tools found</div>
          <div className="text-white/60 text-sm">
            Try adjusting your search or filter criteria
          </div>
        </div>
      )}
    </motion.div>
  );
}
