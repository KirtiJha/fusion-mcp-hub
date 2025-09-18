"use client";

import MCPServerCard from "../components/MCPServerCard";
import { Hero } from "@/components/Hero";
import { Footer } from "@/components/Footer";
import { mcpServers } from "@/data/mcpServers";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  const handleCardClick = (serverId: string) => {
    router.push(`/servers/${serverId}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <Hero />

      {/* MCP Servers Section */}
      <section className="pb-32 pt-16 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                Salesforce Development
              </h2>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-slate-400">{mcpServers.length}</span>
                <span className="text-slate-500">View all →</span>
              </div>
            </div>
            <p className="text-slate-400 text-lg">
              Specialized MCP servers designed for enhanced Salesforce
              development workflows
            </p>
          </div>

          {/* Server Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {mcpServers.map((server, index) => (
              <MCPServerCard
                key={server.id}
                server={server}
                index={index}
                onCardClick={handleCardClick}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
