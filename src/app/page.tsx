"use client";

import { Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import MCPServerCard from "../components/MCPServerCard";
import { CustomServerCard } from "../components/CustomServerCard";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, Loader2, AlertCircle, Wrench, LogIn } from "lucide-react";
import { SubmitModalHandler } from "@/components/submit-modal-handler";
import { AddServerFromGitHubModal } from "@/components/AddServerFromGitHubModal";
import { AddServerFromJSONModal } from "@/components/AddServerFromJSONModal";
import { useServers } from "@/hooks/useServers";
import { useCustomServers } from "@/hooks/useCustomServers";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { currentWorkspace } = useWorkspaceContext();
  const { servers, isLoading, error } = useServers();
  const {
    customServers,
    isLoading: customLoading,
    error: customError,
  } = useCustomServers({ workspaceId: currentWorkspace?.id });

  // Debug logging
  console.log("🏠 Current workspace:", currentWorkspace?.name || "Personal");
  console.log("📦 Custom servers for workspace:", customServers);
  console.log("⏳ Custom loading:", customLoading);
  console.log("❌ Custom error:", customError);

  const handleCardClick = (serverId: string) => {
    router.push(`/servers/${serverId}`);
  };

  const handleCustomServerClick = (serverId: string) => {
    router.push(`/custom-server?tab=manage&serverId=${serverId}`);
  };

  // Show loading state while checking authentication
  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400 mx-auto mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Show welcome message for unauthenticated users
  if (!session) {
    return (
      <div>
        {/* Navigation */}
        <Navigation />

        {/* Public Hero Section */}
        <Hero servers={servers} isLoading={isLoading} />

        {/* Public preview of servers - read only */}
        <section className="pb-32 pt-16 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                Available MCP Servers
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto mb-8">
                Sign in to access and manage these powerful MCP servers for your
                development workflow.
              </p>
              <Link
                href="/login"
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg shadow-lg hover:shadow-blue-500/25 transition-all duration-300"
              >
                <LogIn className="w-5 h-5" />
                <span>Sign In to Access</span>
              </Link>
            </div>

            {/* Server preview grid - disabled */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-60 pointer-events-none">
              {isLoading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-slate-800/50 rounded-xl p-6 animate-pulse"
                    >
                      <div className="h-6 bg-slate-700 rounded mb-4"></div>
                      <div className="h-4 bg-slate-700 rounded mb-2"></div>
                      <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                    </div>
                  ))
                : servers
                    .slice(0, 6)
                    .map((server, index) => (
                      <MCPServerCard
                        key={server.id}
                        server={server}
                        index={index}
                        onCardClick={() => {}}
                      />
                    ))}
            </div>
          </div>
        </section>

        <Footer />
      </div>
    );
  }

  return (
    <div>
      {/* Navigation */}
      <Navigation />

      {/* Hero Section */}
      <Hero servers={servers} isLoading={isLoading} />

      {/* How to Use Custom Servers - Collapsible Instructions Section */}
      <section className="py-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem
              value="custom-server-guide"
              className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-2xl backdrop-blur-sm overflow-hidden"
            >
              <AccordionTrigger className="px-8 py-6 hover:no-underline [&[data-state=open]]:border-b [&[data-state=open]]:border-blue-500/20">
                <div className="flex items-center gap-4 text-left w-full">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                      <Wrench className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                      How to Use Your Custom Servers
                      <span className="text-xs font-normal text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded-full">
                        Quick Guide
                      </span>
                    </h2>
                    <p className="text-sm text-slate-400 font-normal">
                      Click to expand step-by-step instructions for downloading,
                      installing, and using your custom servers
                    </p>
                  </div>
                </div>
              </AccordionTrigger>

              <AccordionContent className="px-8 pb-8 pt-6">
                <div className="space-y-8">
                  <div>
                    <p className="text-slate-300 mb-6">
                      Manage your custom servers using either the{" "}
                      <strong className="text-white">Web UI</strong> or the{" "}
                      <strong className="text-blue-400">
                        Command Line Interface (CLI)
                      </strong>{" "}
                      for enhanced developer workflow:
                    </p>

                    {/* Two methods tabs/sections */}
                    <div className="space-y-6">
                      {/* Method 1: Web UI */}
                      <div className="border border-slate-700 rounded-xl p-6 bg-slate-800/30">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                          <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-sm">
                            Web UI
                          </span>
                          Manual Download & Setup
                        </h3>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 bg-blue-500/20 text-blue-400 rounded flex items-center justify-center text-xs font-bold">
                                1
                              </div>
                              <h4 className="text-white font-medium text-sm">
                                Download
                              </h4>
                            </div>
                            <p className="text-xs text-slate-400">
                              Click{" "}
                              <strong className="text-white">Download</strong>{" "}
                              button to get the ZIP package
                            </p>
                          </div>
                          <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 bg-purple-500/20 text-purple-400 rounded flex items-center justify-center text-xs font-bold">
                                2
                              </div>
                              <h4 className="text-white font-medium text-sm">
                                Install
                              </h4>
                            </div>
                            <p className="text-xs text-slate-400">
                              Extract, run{" "}
                              <code className="bg-slate-800 px-1 rounded text-blue-400">
                                npm install
                              </code>{" "}
                              and{" "}
                              <code className="bg-slate-800 px-1 rounded text-green-400">
                                npm start
                              </code>
                            </p>
                          </div>
                          <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 bg-green-500/20 text-green-400 rounded flex items-center justify-center text-xs font-bold">
                                3
                              </div>
                              <h4 className="text-white font-medium text-sm">
                                Configure
                              </h4>
                            </div>
                            <p className="text-xs text-slate-400">
                              Add to Claude Desktop config and start using
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Method 2: CLI */}
                      <div className="border-2 border-blue-500/30 rounded-xl p-6 bg-gradient-to-br from-blue-500/5 to-purple-500/5">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-sm font-mono">
                                fmcp
                              </span>
                              Command Line Interface
                              <span className="px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full text-xs">
                                Recommended
                              </span>
                            </h3>
                            <p className="text-sm text-slate-400">
                              Professional workflow with version control,
                              automated updates, and local editing
                            </p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          {/* Quick Start */}
                          <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                            <h4 className="text-white font-medium mb-3 flex items-center gap-2">
                              <span className="text-blue-400">⚡</span> Quick
                              Start
                            </h4>
                            <div className="space-y-2">
                              <div className="flex items-start gap-3">
                                <span className="text-slate-500 text-sm font-mono mt-0.5">
                                  1.
                                </span>
                                <div className="flex-1">
                                  <p className="text-sm text-slate-300 mb-1">
                                    Run CLI (no installation required)
                                  </p>
                                  <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-cyan-400 border border-slate-700">
                                    npx fusion-mcp-cli --version
                                  </code>
                                  <p className="text-xs text-slate-500 mt-1">
                                    Or create alias: <code className="text-cyan-400">alias fmcp=&quot;npx fusion-mcp-cli&quot;</code>
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-start gap-3">
                                <span className="text-slate-500 text-sm font-mono mt-0.5">
                                  2.
                                </span>
                                <div className="flex-1">
                                  <p className="text-sm text-slate-300 mb-1">
                                    Generate API token in Settings
                                  </p>
                                  <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-blue-400 border border-slate-700">
                                    Settings → API Tokens → Generate Token
                                  </code>
                                </div>
                              </div>
                              <div className="flex items-start gap-3">
                                <span className="text-slate-500 text-sm font-mono mt-0.5">
                                  3.
                                </span>
                                <div className="flex-1">
                                  <p className="text-sm text-slate-300 mb-1">
                                    Authenticate CLI
                                  </p>
                                  <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-green-400 border border-slate-700">
                                    fmcp auth login
                                  </code>
                                </div>
                              </div>
                              <div className="flex items-start gap-3">
                                <span className="text-slate-500 text-sm font-mono mt-0.5">
                                  4.
                                </span>
                                <div className="flex-1">
                                  <p className="text-sm text-slate-300 mb-1">
                                    Pull server to local
                                  </p>
                                  <code className="block bg-slate-800 px-3 py-2 rounded text-xs text-purple-400 border border-slate-700">
                                    fmcp server pull &lt;server-id&gt;
                                  </code>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Key Features */}
                          <div className="grid md:grid-cols-3 gap-3">
                            <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                              <div className="text-blue-400 text-xs font-semibold mb-1">
                                Version Control
                              </div>
                              <p className="text-xs text-slate-400">
                                Automatic version bumping with{" "}
                                <code className="text-blue-400">--major</code>,{" "}
                                <code className="text-purple-400">--minor</code>
                                ,{" "}
                                <code className="text-green-400">--patch</code>
                              </p>
                            </div>
                            <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                              <div className="text-purple-400 text-xs font-semibold mb-1">
                                Local Development
                              </div>
                              <p className="text-xs text-slate-400">
                                Edit locally with your IDE, push changes
                                instantly
                              </p>
                            </div>
                            <div className="bg-slate-900/30 border border-slate-700/30 rounded-lg p-3">
                              <div className="text-green-400 text-xs font-semibold mb-1">
                                History & Rollback
                              </div>
                              <p className="text-xs text-slate-400">
                                View full change history and rollback anytime
                              </p>
                            </div>
                          </div>

                          {/* Common Commands */}
                          <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
                            <h4 className="text-white font-medium mb-3 text-sm">
                              Common Commands
                            </h4>
                            <div className="space-y-2 text-xs">
                              <div className="flex items-center gap-3">
                                <code className="text-blue-400 font-mono w-32">
                                  fmcp server list
                                </code>
                                <span className="text-slate-400">
                                  List all servers
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <code className="text-purple-400 font-mono w-32">
                                  fmcp server push
                                </code>
                                <span className="text-slate-400">
                                  Upload local changes
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <code className="text-green-400 font-mono w-32">
                                  fmcp server status
                                </code>
                                <span className="text-slate-400">
                                  Check sync status
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <code className="text-orange-400 font-mono w-32">
                                  fmcp server history
                                </code>
                                <span className="text-slate-400">
                                  View change history
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* CTA */}
                          <div className="flex items-center justify-between bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-lg p-3">
                            <span className="text-sm text-slate-300">
                              <strong className="text-white">
                                New to CLI?
                              </strong>{" "}
                              Check out the complete guide
                            </span>
                            <Link
                              href="/docs"
                              className="text-sm bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 px-4 py-1.5 rounded-lg transition-colors border border-blue-500/30"
                            >
                              View Docs →
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CTA Buttons */}
                  <div className="flex items-center gap-4 pt-4 border-t border-slate-700/50">
                    <Button
                      onClick={() => router.push("/custom-server")}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your Custom Server
                    </Button>
                    <Link
                      href="/settings"
                      className="text-sm text-blue-400 hover:text-blue-300 underline"
                    >
                      Generate API Token for CLI →
                    </Link>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* MCP Servers Section */}
      <section className="pb-32 pt-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Specialized MCP Servers
                </h2>
                <div className="flex items-center gap-2 text-sm mt-1">
                  <span className="text-slate-400">
                    {isLoading ? "Loading..." : servers.length}
                  </span>
                  <span className="text-slate-500">servers available</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <AddServerFromGitHubModal />
                {/* Admin-only: Add Server With JSON */}
                {session?.user?.role === "admin" && <AddServerFromJSONModal />}
              </div>
            </div>
            <p className="text-slate-400 text-lg">
              Role-based MCP servers designed for enhanced Salesforce
              development workflows and specialized business operations
            </p>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
              <span className="ml-3 text-slate-400">Loading servers...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="flex items-center justify-center py-12">
              <AlertCircle className="h-8 w-8 text-red-400" />
              <span className="ml-3 text-red-400">
                Error loading servers: {error}
              </span>
            </div>
          )}

          {/* Server Cards Grid */}
          {!isLoading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
              {servers.map((server, index) => (
                <MCPServerCard
                  key={server.id}
                  server={server}
                  index={index}
                  onCardClick={handleCardClick}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Custom Servers Section */}
      <section className="pb-32 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Custom Servers
                </h2>
                <div className="flex items-center gap-2 text-sm mt-1">
                  <span className="text-slate-400">
                    {customLoading ? "Loading..." : customServers.length}
                  </span>
                  <span className="text-slate-500">custom servers created</span>
                </div>
              </div>

              {/* Create Custom Server Button */}
              <Button
                className="flex items-center gap-2"
                onClick={() => router.push("/custom-server")}
              >
                <Wrench className="h-4 w-4" />
                Create Custom Server
              </Button>
            </div>
            <p className="text-slate-400 text-lg">
              User-created custom MCP servers combining tools from multiple
              sources into unified solutions tailored for specific workflows
            </p>
          </div>

          {/* Loading State */}
          {customLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
              <span className="ml-3 text-slate-400">
                Loading custom servers...
              </span>
            </div>
          )}

          {/* Error State */}
          {customError && (
            <div className="flex items-center justify-center py-12">
              <AlertCircle className="h-8 w-8 text-red-400" />
              <span className="ml-3 text-red-400">
                Error loading custom servers: {customError}
              </span>
            </div>
          )}

          {/* No Custom Servers State */}
          {!customLoading && !customError && customServers.length === 0 && (
            <div className="text-center py-12">
              <Wrench className="h-16 w-16 text-slate-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                No Custom Servers Yet
              </h3>
              <p className="text-slate-400 mb-6 max-w-md mx-auto">
                Create your first custom MCP server by combining tools from
                multiple sources into a unified solution.
              </p>
              <Button onClick={() => router.push("/custom-server")}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Custom Server
              </Button>
            </div>
          )}

          {/* Custom Server Cards Grid */}
          {!customLoading && !customError && customServers.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
              {customServers.map((server, index) => (
                <CustomServerCard
                  key={server.id}
                  server={server}
                  index={index}
                  onCardClick={handleCustomServerClick}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Submit Modal Handler */}
      <Suspense fallback={null}>
        <SubmitModalHandler />
      </Suspense>
    </div>
  );
}
