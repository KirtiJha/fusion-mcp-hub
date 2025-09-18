"use client";

import { motion } from "framer-motion";
import {
  Code,
  Database,
  Bot,
  ArrowRight,
  Sparkles,
  Zap,
  Star,
} from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto px-4 py-20">
        <div className="w-full">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex justify-center mb-6"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full glass-effect border border-purple-500/30 group hover:border-purple-400/50 transition-all duration-300">
              <Sparkles className="w-3 h-3 mr-2 text-purple-400 group-hover:animate-spin" />
              <span className="text-purple-200 text-xs font-medium tracking-wide">
                Model Context Protocol Hub
              </span>
              <div className="ml-2 w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
            </div>
          </motion.div>

          {/* Main Heading */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="text-center mb-6"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-4 leading-tight">
              <span className="block text-white">ISC</span>
              <span className="block text-gradient">Code-Connect</span>
              <span className="block text-lg sm:text-xl lg:text-2xl font-light text-gray-400 mt-2">
                MCP Hub
              </span>
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg text-gray-300 max-w-3xl mx-auto mb-8 leading-relaxed text-center"
          >
            Supercharge your Salesforce development with
            <span className="text-blue-400 font-semibold">
              {" "}
              AI-powered MCP servers
            </span>
            . Access Carbon design patterns, leverage vector search, and
            automate workflows with{" "}
            <span className="text-purple-400 font-semibold">
              intelligent agents
            </span>
            .
          </motion.p>

          {/* Feature Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="flex flex-wrap justify-center gap-3 mb-8"
          >
            {[
              { icon: Code, label: "Code Intelligence", color: "blue" },
              { icon: Database, label: "Vector Search", color: "green" },
              { icon: Bot, label: "AI Agents", color: "purple" },
              { icon: Zap, label: "59+ Tools", color: "yellow" },
            ].map((feature, index) => (
              <motion.div
                key={feature.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
                className={`glass-effect rounded-full px-4 py-2 border border-${feature.color}-500/30 hover:border-${feature.color}-400/60 transition-all duration-300 group cursor-pointer`}
              >
                <div className="flex items-center space-x-2">
                  <feature.icon
                    className={`w-4 h-4 text-${feature.color}-400 group-hover:scale-110 transition-transform`}
                  />
                  <span className="text-gray-200 font-medium text-sm">
                    {feature.label}
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-12"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative px-6 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-xl font-semibold text-white shadow-xl hover:shadow-purple-500/25 transition-all duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center">
                <Sparkles className="w-4 h-4 mr-2 group-hover:animate-spin" />
                Explore MCP Servers
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group bg-gradient-to-r from-slate-800/60 to-slate-700/60 hover:from-slate-700/80 hover:to-slate-600/80 backdrop-blur-sm shadow-lg px-6 py-3 rounded-xl font-semibold text-gray-200 transition-all duration-300"
            >
              <div className="flex items-center">
                <Star className="w-4 h-4 mr-2 text-yellow-400" />
                View Documentation
              </div>
            </motion.button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="flex justify-center"
          >
            <div className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl rounded-xl p-6">
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-400 mb-1">3</div>
                  <div className="text-gray-400 text-xs">MCP Servers</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-400 mb-1">
                    59+
                  </div>
                  <div className="text-gray-400 text-xs">AI Tools</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-pink-400 mb-1">∞</div>
                  <div className="text-gray-400 text-xs">Possibilities</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
