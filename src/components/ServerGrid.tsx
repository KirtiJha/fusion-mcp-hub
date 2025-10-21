"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import MCPServerCard from "./MCPServerCard";
import { CustomServerCard } from "./CustomServerCard";
import { Button } from "@/components/ui/button";
import { ServerCardSkeletonGrid } from "@/components/skeletons/ServerCardSkeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, AlertCircle, Wrench, LogIn } from "lucide-react";
import { useWorkspaceContext } from "@/contexts/WorkspaceContext";
import { useCustomServers } from "@/hooks/useCustomServers";
import Link from "next/link";
import type { MCPServer } from "@/types/community";
import { AddServerFromGitHubModal } from "./AddServerFromGitHubModal";
import { AddServerFromJSONModal } from "./AddServerFromJSONModal";
import type { Session } from "next-auth";

interface ServerGridProps {
  initialServers: MCPServer[];
  initialSession: Session | null;
}

export function ServerGrid({
  initialServers,
  initialSession,
}: ServerGridProps) {
  const router = useRouter();
  const { currentWorkspace } = useWorkspaceContext();
  const [isLoaded, setIsLoaded] = useState(false);

  const {
    customServers,
    isLoading: customLoading,
    error: customError,
  } = useCustomServers({ workspaceId: currentWorkspace?.id });

  // Wait for component to mount before showing overlay
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const handleCardClick = (serverId: string) => {
    router.push(`/servers/${serverId}`);
  };

  const handleCustomServerClick = (serverId: string) => {
    router.push(`/custom-server?tab=manage&serverId=${serverId}`);
  };

  return (
    <>
      {/* Unauthenticated Section */}
      {!initialSession && initialServers.length > 0 && (
        <section
          className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative min-h-[600px] transition-opacity duration-500 ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">
              Featured MCP Servers
            </h2>
            <p className="text-slate-400">
              Sign in to access custom servers and team workspaces
            </p>
          </div>

          {/* Servers Grid with Blur Effect */}
          <div className="relative">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 blur-md pointer-events-none select-none">
              {initialServers.slice(0, 8).map((server, index) => (
                <MCPServerCard
                  key={server.id}
                  server={server}
                  index={index}
                  onCardClick={handleCardClick}
                />
              ))}
            </div>

            {/* Overlay with Sign In Button */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/30 backdrop-blur-sm">
              <div className="text-center space-y-6 max-w-md px-4">
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-white">
                    Unlock the Full Experience
                  </h3>
                  <p className="text-slate-300">
                    Sign in to browse servers, create custom configurations, and
                    collaborate with your team
                  </p>
                </div>
                <Link href="/api/auth/signin">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-semibold px-8 py-6 text-lg shadow-xl hover:shadow-purple-500/25 transition-all duration-300"
                  >
                    <LogIn className="mr-3 h-5 w-5" />
                    Sign In to Continue
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Authenticated Sections */}
      {initialSession && (
        <>
          {/* Community Servers */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Community MCP Servers
                </h2>
                <p className="text-slate-400">
                  Browse and discover servers created by the community
                </p>
              </div>
              <div className="flex items-center gap-3">
                <AddServerFromGitHubModal />
                {initialSession?.user?.role === "admin" && (
                  <AddServerFromJSONModal />
                )}
              </div>
            </div>

            {initialServers.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <AlertCircle className="mx-auto h-12 w-12 mb-4" />
                <p>No servers found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {initialServers.map((server, index) => (
                  <MCPServerCard
                    key={server.id}
                    server={server}
                    index={index}
                    onCardClick={handleCardClick}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Custom Servers Section */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Accordion type="single" collapsible defaultValue="custom-servers">
              <AccordionItem value="custom-servers">
                <AccordionTrigger className="text-2xl font-bold text-white hover:no-underline">
                  <div className="flex items-center gap-2">
                    <Wrench className="h-6 w-6 text-blue-500" />
                    <span>My Custom Servers</span>
                    {customServers.length > 0 && (
                      <span className="ml-2 px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm">
                        {customServers.length}
                      </span>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-slate-400">
                        Servers you&apos;ve created for{" "}
                        <span className="text-blue-400">
                          {currentWorkspace?.name || "Personal"}
                        </span>{" "}
                        workspace
                      </p>
                      <Link href="/custom-server">
                        <Button
                          variant="outline"
                          className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Create Custom Server
                        </Button>
                      </Link>
                    </div>

                    {customLoading ? (
                      <ServerCardSkeletonGrid count={4} />
                    ) : customError ? (
                      <div className="text-center py-8 text-destructive">
                        <AlertCircle className="mx-auto h-8 w-8 mb-2" />
                        <p>{customError}</p>
                      </div>
                    ) : customServers.length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-slate-700 rounded-xl">
                        <Wrench className="mx-auto h-12 w-12 text-slate-600 mb-4" />
                        <p className="text-slate-400 mb-4">
                          No custom servers yet
                        </p>
                        <Link href="/custom-server">
                          <Button variant="outline">
                            <Plus className="mr-2 h-4 w-4" />
                            Create Your First Custom Server
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>
        </>
      )}
    </>
  );
}
