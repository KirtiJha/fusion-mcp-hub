'use client';

import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import MCPServerCard from "./MCPServerCard";
import { CustomServerCard } from "./CustomServerCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ServerCardSkeletonGrid } from "@/components/skeletons/ServerCardSkeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Plus, AlertCircle, Wrench, LogIn, Search, ChevronLeft, ChevronRight } from "lucide-react";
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

const ITEMS_PER_PAGE = 12;

export function ServerGrid({ initialServers, initialSession }: ServerGridProps) {
  const router = useRouter();
  const { currentWorkspace } = useWorkspaceContext();
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Pagination and search states for community servers
  const [communityPage, setCommunityPage] = useState(1);
  const [communitySearch, setCommunitySearch] = useState("");
  
  // Pagination and search states for custom servers
  const [customPage, setCustomPage] = useState(1);
  const [customSearch, setCustomSearch] = useState("");
  
  const {
    customServers,
    isLoading: customLoading,
    error: customError,
    refetch: refetchCustomServers,
  } = useCustomServers({ workspaceId: currentWorkspace?.id });

  // Wait for component to mount before showing overlay
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 300);
    return () => clearTimeout(timer);
  }, []);

  // Filter and paginate community servers
  const filteredCommunityServers = useMemo(() => {
    return initialServers.filter((server) =>
      server.name.toLowerCase().includes(communitySearch.toLowerCase()) ||
      server.description.toLowerCase().includes(communitySearch.toLowerCase()) ||
      server.tags?.some(tag => tag.toLowerCase().includes(communitySearch.toLowerCase()))
    );
  }, [initialServers, communitySearch]);

  const paginatedCommunityServers = useMemo(() => {
    const startIndex = (communityPage - 1) * ITEMS_PER_PAGE;
    return filteredCommunityServers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredCommunityServers, communityPage]);

  const totalCommunityPages = Math.ceil(filteredCommunityServers.length / ITEMS_PER_PAGE);

  // Filter and paginate custom servers
  const filteredCustomServers = useMemo(() => {
    return customServers.filter((server) =>
      server.name.toLowerCase().includes(customSearch.toLowerCase()) ||
      server.description.toLowerCase().includes(customSearch.toLowerCase())
    );
  }, [customServers, customSearch]);

  const paginatedCustomServers = useMemo(() => {
    const startIndex = (customPage - 1) * ITEMS_PER_PAGE;
    return filteredCustomServers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredCustomServers, customPage]);

  const totalCustomPages = Math.ceil(filteredCustomServers.length / ITEMS_PER_PAGE);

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
        <section className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative min-h-[600px] transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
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
                    Sign in to browse servers, create custom configurations, and collaborate with your team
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
                {initialSession?.user?.role === "admin" && <AddServerFromJSONModal />}
              </div>
            </div>

            {/* Search Box for Community Servers */}
            <div className="mb-6">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Search community servers..."
                  value={communitySearch}
                  onChange={(e) => {
                    setCommunitySearch(e.target.value);
                    setCommunityPage(1); // Reset to first page on search
                  }}
                  className="pl-10 bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500"
                />
              </div>
            </div>

            {initialServers.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <AlertCircle className="mx-auto h-12 w-12 mb-4" />
                <p>No servers found</p>
              </div>
            ) : filteredCommunityServers.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Search className="mx-auto h-12 w-12 mb-4" />
                <p>No servers match your search</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {paginatedCommunityServers.map((server, index) => (
                    <MCPServerCard
                      key={server.id}
                      server={server}
                      index={index}
                      onCardClick={handleCardClick}
                    />
                  ))}
                </div>

                {/* Pagination Controls for Community Servers */}
                {totalCommunityPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCommunityPage((prev) => Math.max(1, prev - 1))}
                      disabled={communityPage === 1}
                      className="border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 text-sm">
                        Page {communityPage} of {totalCommunityPages}
                      </span>
                      <span className="text-slate-600 text-sm">
                        ({filteredCommunityServers.length} servers)
                      </span>
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCommunityPage((prev) => Math.min(totalCommunityPages, prev + 1))}
                      disabled={communityPage === totalCommunityPages}
                      className="border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </>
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

                    {/* Search Box for Custom Servers */}
                    {customServers.length > 0 && (
                      <div className="mb-6">
                        <div className="relative max-w-md">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <Input
                            type="text"
                            placeholder="Search custom servers..."
                            value={customSearch}
                            onChange={(e) => {
                              setCustomSearch(e.target.value);
                              setCustomPage(1); // Reset to first page on search
                            }}
                            className="pl-10 bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                    )}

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
                    ) : filteredCustomServers.length === 0 ? (
                      <div className="text-center py-12 text-slate-400">
                        <Search className="mx-auto h-12 w-12 mb-4" />
                        <p>No custom servers match your search</p>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                          {paginatedCustomServers.map((server, index) => (
                            <CustomServerCard
                              key={server.id}
                              server={server}
                              index={index}
                              onCardClick={handleCustomServerClick}
                              onDelete={refetchCustomServers}
                            />
                          ))}
                        </div>

                        {/* Pagination Controls for Custom Servers */}
                        {totalCustomPages > 1 && (
                          <div className="mt-8 flex items-center justify-center gap-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setCustomPage((prev) => Math.max(1, prev - 1))}
                              disabled={customPage === 1}
                              className="border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <ChevronLeft className="h-4 w-4 mr-1" />
                              Previous
                            </Button>
                            
                            <div className="flex items-center gap-2">
                              <span className="text-slate-400 text-sm">
                                Page {customPage} of {totalCustomPages}
                              </span>
                              <span className="text-slate-600 text-sm">
                                ({filteredCustomServers.length} servers)
                              </span>
                            </div>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setCustomPage((prev) => Math.min(totalCustomPages, prev + 1))}
                              disabled={customPage === totalCustomPages}
                              className="border-slate-700 text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Next
                              <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                          </div>
                        )}
                      </>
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
