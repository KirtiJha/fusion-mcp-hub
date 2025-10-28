"use client";

import { MotionDiv } from "@/lib/motion";
import { Zap, Lightbulb } from "lucide-react";
import type { MCPServer } from "@/types/community";

interface ServerOverviewProps {
  server: MCPServer;
}

export default function ServerOverview({ server }: ServerOverviewProps) {

  const features = server.features.map((feature) => ({
    icon: Zap, // Default icon for all features; can be customized if needed
    title: feature,
    description: "", // Description can be added dynamically if available in the server object
  }));

  const stats = [
    { label: "Server ID", value: server.id },
    { label: "Total Tools", value: server.tools.length },
    { label: "Language", value: server.language },
    { label: "Category", value: server.category },
    { label: "License", value: "MIT" },
  ];

  return (
    <MotionDiv
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto px-6 py-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-4">
              About this server
            </h2>
            <div className="prose prose-invert max-w-none">
              <p className="text-white/70 leading-relaxed">
                {server.description}
              </p>
              {/* <p className="text-white/70 leading-relaxed mt-4">
                This MCP server provides comprehensive integration capabilities
                for Salesforce development workflows, offering a wide range of
                tools and utilities to streamline your development process.
              </p> */}
            </div>
          </div>

          {/* Features */}
          <div>
            <h2 className="text-xl font-semibold text-white mb-6">
              Key Features
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <MotionDiv
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl hover:from-slate-800/60 hover:to-slate-900/60 transition-all duration-300 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 shadow-lg">
                      <feature.icon className="w-6 h-6 text-blue-400 group-hover:text-blue-300 transition-colors" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white mb-1">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-white/60">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </MotionDiv>
              ))}
            </div>
          </div>

          {/* Use Cases */}
          {server.useCases && server.useCases.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold text-white mb-6">
                Use Cases
              </h2>
              <div className="space-y-3">
                {server.useCases.map((useCase, index) => (
                  <MotionDiv
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-lg"
                  >
                    <div className="flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                      <p className="text-white/80 text-sm leading-relaxed">
                        {useCase}
                      </p>
                    </div>
                  </MotionDiv>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl shadow-2xl">
            <h3 className="font-semibold text-white mb-6">
              Server Information
            </h3>
            <div className="space-y-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex justify-between items-center py-2"
                >
                  <span className="text-white/70 text-sm">{stat.label}</span>
                  <span className="text-white font-medium">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Install - Hidden for now */}
          {/* <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm shadow-lg">
            <h3 className="font-semibold text-white mb-2">Quick Install</h3>
            <p className="text-white/70 text-sm mb-4">
              Get started with this MCP server in seconds
            </p>
            <div className="bg-black/20 rounded-lg p-3 font-mono text-sm text-white/80">
              npm install {server.id}
            </div>
          </div> */}
        </div>
      </div>
    </MotionDiv>
  );
}
