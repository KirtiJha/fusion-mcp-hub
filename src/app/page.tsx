"use client";

import { Suspense } from "react";
import MCPServerCard from "../components/MCPServerCard";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { Navigation } from "@/components/navigation";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, AlertCircle } from "lucide-react";
import { SubmitModalHandler } from "@/components/submit-modal-handler";
import { useServers } from "@/hooks/useServers";

export default function Home() {
  const router = useRouter();
  const { servers, isLoading, error } = useServers();

  const handleCardClick = (serverId: string) => {
    router.push(`/servers/${serverId}`);
  };

  return (
    <div>
      {/* Navigation */}
      <Navigation />

      {/* Hero Section */}
      <Hero />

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

              {/* Submit Server Button */}
              <Button
                className="flex items-center gap-2"
                onClick={() => router.push("/?tab=submit")}
              >
                <Plus className="h-4 w-4" />
                Submit Server
              </Button>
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
                  key={server.id || server._id?.toString()}
                  server={server}
                  index={index}
                  onCardClick={handleCardClick}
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
