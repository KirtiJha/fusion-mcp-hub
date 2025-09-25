"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sparkles,
  Search,
  Filter,
  Grid3X3,
  List,
  Settings,
  Save,
  Download,
  TrendingUp,
  Zap,
  Users,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/Footer";
import { WorkflowTemplateCard } from "@/components/composition/WorkflowTemplateCard";
import { ServerSelection } from "@/components/composition/ServerSelection";
import { WorkflowPreview } from "@/components/composition/WorkflowPreview";
import { useCompositionEngine } from "@/hooks/useComposition";
import { useServers } from "@/hooks/useServers";
import { MCPServer } from "@/data/mcpServers";
import { CompositionServer, WorkflowTemplate } from "@/types/composition";

export default function SmartCompositionPage() {
  const { templates, compatibility, profiles, ui } = useCompositionEngine();
  const { servers } = useServers();
  const [activeTab, setActiveTab] = useState("browse");
  const [selectedTemplate, setSelectedTemplate] =
    useState<WorkflowTemplate | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [favoriteTemplates, setFavoriteTemplates] = useState<Set<string>>(
    new Set()
  );

  // Auto-analyze compatibility when servers change
  useEffect(() => {
    if (ui.uiState.selectedServers.length > 1) {
      const serverIds = ui.uiState.selectedServers.map((s) => s.serverId);
      compatibility.analyzeCompatibility(serverIds);
    } else {
      compatibility.clearAnalysis();
    }
  }, [ui.uiState.selectedServers, compatibility]);

  const handleTemplateSelect = (template: WorkflowTemplate) => {
    ui.applyTemplate(template);
    setSelectedTemplate(template);
    setActiveTab("builder");
    setShowPreview(true);
  };

  const handleTemplatePreview = (template: WorkflowTemplate) => {
    setSelectedTemplate(template);
    setShowPreview(true);
  };

  const handleServerAdd = (server: MCPServer) => {
    const compositionServer: CompositionServer = {
      serverId: server.id,
      serverName: server.name,
      required: true,
      position: { x: 100, y: 100 },
      selectedTools: server.tools.slice(0, 5).map((t) => t.name), // Select first 5 tools by default
      alias: server.name,
    };
    ui.addServer(compositionServer);
  };

  const handleServerRemove = (serverId: string) => {
    ui.removeServer(serverId);
  };

  const handleFavoriteToggle = (templateId: string) => {
    setFavoriteTemplates((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(templateId)) {
        newFavorites.delete(templateId);
      } else {
        newFavorites.add(templateId);
      }
      return newFavorites;
    });
  };

  const handleSaveProfile = async () => {
    if (ui.uiState.selectedServers.length === 0) return;

    try {
      await profiles.createProfile(
        selectedTemplate?.name || "Custom Workflow",
        selectedTemplate?.description || "Custom server composition",
        "custom",
        ui.uiState.selectedServers
      );
      // Show success message
    } catch (error) {
      console.error("Failed to save profile:", error);
      // Show error message
    }
  };

  const handleDownloadConfig = () => {
    const config = {
      mcpServers: ui.uiState.selectedServers.reduce((acc, server) => {
        acc[server.alias || server.serverName] = {
          command: "node",
          args: [`${server.serverId}-bridge.js`],
          env: {
            SERVER_ID: server.serverId,
            SELECTED_TOOLS: server.selectedTools.join(","),
          },
        };
        return acc;
      }, {} as Record<string, unknown>),
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mcp-config.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredTemplates = templates.templates.filter((template) => {
    const matchesSearch =
      !ui.uiState.searchQuery ||
      template.name
        .toLowerCase()
        .includes(ui.uiState.searchQuery.toLowerCase()) ||
      template.description
        .toLowerCase()
        .includes(ui.uiState.searchQuery.toLowerCase()) ||
      template.tags.some((tag) =>
        tag.toLowerCase().includes(ui.uiState.searchQuery.toLowerCase())
      );

    const matchesCategory =
      ui.uiState.filters.categories.length === 0 ||
      ui.uiState.filters.categories.includes(template.category);

    const matchesComplexity =
      ui.uiState.filters.complexity.length === 0 ||
      ui.uiState.filters.complexity.includes(template.complexity);

    const matchesPopularity =
      template.popularity >= ui.uiState.filters.popularity.min &&
      template.popularity <= ui.uiState.filters.popularity.max;

    const matchesOfficial = !ui.uiState.filters.official || template.isOfficial;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesComplexity &&
      matchesPopularity &&
      matchesOfficial
    );
  });

  const categories = Array.from(
    new Set(templates.templates.map((t) => t.category))
  );
  const popularTemplates = templates.templates
    .filter((t) => t.popularity > 80)
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="relative">
        {/* Hero Section */}
        <section className="pt-24 pb-12 bg-gradient-to-br from-slate-900 via-blue-900/20 to-purple-900/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <div className="inline-flex items-center px-4 py-2 bg-blue-500/10 rounded-full text-blue-400 text-sm mb-6">
                <Sparkles className="w-4 h-4 mr-2" />
                Smart Server Composition Engine
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Intelligent MCP Workflow
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  {" "}
                  Builder
                </span>
              </h1>
              <p className="text-xl text-slate-300 max-w-3xl mx-auto">
                Create powerful development workflows by intelligently combining
                MCP servers. Get AI-powered recommendations, conflict detection,
                and ready-to-use templates.
              </p>
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
            >
              <Card className="bg-slate-800/50 border-slate-700 text-center">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-white mb-1">
                    {templates.templates.length}
                  </div>
                  <div className="text-sm text-slate-400">
                    Workflow Templates
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 text-center">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-white mb-1">
                    {servers.length}
                  </div>
                  <div className="text-sm text-slate-400">
                    Available Servers
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 text-center">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-white mb-1">
                    {categories.length}
                  </div>
                  <div className="text-sm text-slate-400">Categories</div>
                </CardContent>
              </Card>
              <Card className="bg-slate-800/50 border-slate-700 text-center">
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-white mb-1">AI</div>
                  <div className="text-sm text-slate-400">Powered</div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Main Content */}
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-6"
            >
              <TabsList className="grid w-full grid-cols-3 bg-slate-800/50 border border-slate-700">
                <TabsTrigger
                  value="browse"
                  className="data-[state=active]:bg-blue-600"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Browse Templates
                </TabsTrigger>
                <TabsTrigger
                  value="builder"
                  className="data-[state=active]:bg-blue-600"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Workflow Builder
                </TabsTrigger>
                <TabsTrigger
                  value="profiles"
                  className="data-[state=active]:bg-blue-600"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Project Profiles
                </TabsTrigger>
              </TabsList>

              {/* Browse Templates Tab */}
              <TabsContent value="browse" className="space-y-6">
                {/* Search and Filters */}
                <Card className="bg-slate-800/30 border-slate-700">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white">
                        Discover Workflow Templates
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            ui.setViewMode(
                              ui.uiState.viewMode === "grid" ? "list" : "grid"
                            )
                          }
                          className="text-slate-300 border-slate-600"
                        >
                          {ui.uiState.viewMode === "grid" ? (
                            <List className="w-4 h-4" />
                          ) : (
                            <Grid3X3 className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-slate-300 border-slate-600"
                        >
                          <Filter className="w-4 h-4 mr-2" />
                          Filters
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex space-x-4">
                      <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <Input
                          placeholder="Search templates, categories, or use cases..."
                          value={ui.uiState.searchQuery}
                          onChange={(e) => ui.setSearchQuery(e.target.value)}
                          className="pl-10 bg-slate-700/50 border-slate-600 text-slate-200"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Popular Templates */}
                {popularTemplates.length > 0 && !ui.uiState.searchQuery && (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-yellow-400" />
                      <h3 className="text-lg font-semibold text-white">
                        Popular Templates
                      </h3>
                      <Badge className="bg-yellow-500/20 text-yellow-300">
                        Trending
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {popularTemplates.map((template, index) => (
                        <WorkflowTemplateCard
                          key={template.id}
                          template={template}
                          index={index}
                          onSelect={handleTemplateSelect}
                          onPreview={handleTemplatePreview}
                          onFavorite={handleFavoriteToggle}
                          isFavorited={favoriteTemplates.has(template.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* All Templates */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">
                      {ui.uiState.searchQuery
                        ? "Search Results"
                        : "All Templates"}
                    </h3>
                    <Badge variant="outline" className="text-slate-400">
                      {filteredTemplates.length} templates
                    </Badge>
                  </div>

                  {templates.isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <Card
                          key={i}
                          className="bg-slate-800/50 border-slate-700 animate-pulse"
                        >
                          <CardContent className="p-6">
                            <div className="h-32 bg-slate-700 rounded"></div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : filteredTemplates.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredTemplates.map((template, index) => (
                        <WorkflowTemplateCard
                          key={template.id}
                          template={template}
                          index={index}
                          onSelect={handleTemplateSelect}
                          onPreview={handleTemplatePreview}
                          onFavorite={handleFavoriteToggle}
                          isFavorited={favoriteTemplates.has(template.id)}
                        />
                      ))}
                    </div>
                  ) : (
                    <Card className="bg-slate-800/30 border-slate-700">
                      <CardContent className="py-12 text-center">
                        <Search className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-300 mb-2">
                          No templates found
                        </h3>
                        <p className="text-slate-500">
                          Try adjusting your search or filter criteria
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Workflow Builder Tab */}
              <TabsContent value="builder" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Server Selection */}
                  <div className="space-y-6">
                    <ServerSelection
                      servers={servers}
                      selectedServers={ui.uiState.selectedServers}
                      onServerAdd={handleServerAdd}
                      onServerRemove={handleServerRemove}
                      compatibilityInfo={
                        compatibility.analysis
                          ? {
                              score: compatibility.analysis.compatibility.score,
                              issues:
                                compatibility.analysis.compatibility.issues,
                            }
                          : undefined
                      }
                    />
                  </div>

                  {/* Workflow Preview */}
                  <div className="space-y-6">
                    <WorkflowPreview
                      template={selectedTemplate || undefined}
                      customServers={
                        !selectedTemplate
                          ? ui.uiState.selectedServers
                          : undefined
                      }
                      analysisResults={
                        compatibility.analysis
                          ? {
                              score: compatibility.analysis.compatibility.score,
                              issues:
                                compatibility.analysis.compatibility.issues,
                              recommendations:
                                compatibility.analysis.compatibility
                                  .recommendations,
                            }
                          : undefined
                      }
                      onApply={() => {
                        // Handle workflow application
                        console.log("Applying workflow...");
                      }}
                      onDownloadConfig={handleDownloadConfig}
                      onCustomize={() => {
                        // Handle customization
                        console.log("Customizing workflow...");
                      }}
                    />

                    {/* Action Buttons */}
                    {ui.uiState.selectedServers.length > 0 && (
                      <Card className="bg-slate-800/30 border-slate-700">
                        <CardContent className="pt-6">
                          <div className="flex justify-between items-center">
                            <div className="text-sm text-slate-400">
                              {ui.uiState.selectedServers.length} servers
                              selected
                            </div>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                onClick={handleSaveProfile}
                                disabled={profiles.isLoading}
                                className="text-slate-300 border-slate-600 hover:bg-slate-700"
                              >
                                <Save className="w-4 h-4 mr-2" />
                                Save Profile
                              </Button>
                              <Button
                                onClick={handleDownloadConfig}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white"
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Download Config
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Project Profiles Tab */}
              <TabsContent value="profiles" className="space-y-6">
                <Card className="bg-slate-800/30 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">
                      Project Profiles
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {profiles.profiles.length === 0 ? (
                      <div className="text-center py-12">
                        <Users className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-300 mb-2">
                          No profiles yet
                        </h3>
                        <p className="text-slate-500 mb-4">
                          Create your first project profile in the Workflow
                          Builder
                        </p>
                        <Button
                          onClick={() => setActiveTab("builder")}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white"
                        >
                          <Zap className="w-4 h-4 mr-2" />
                          Start Building
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {profiles.profiles.map((profile) => (
                          <Card
                            key={profile.id}
                            className="bg-slate-700/50 border-slate-600"
                          >
                            <CardHeader>
                              <CardTitle className="text-white text-lg">
                                {profile.name}
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <p className="text-slate-300 text-sm mb-4">
                                {profile.description}
                              </p>
                              <div className="flex items-center justify-between">
                                <Badge className="bg-blue-500/20 text-blue-300">
                                  {profile.servers.length} servers
                                </Badge>
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    profiles.selectProfile(profile.id)
                                  }
                                  className="bg-blue-600 hover:bg-blue-500 text-white"
                                >
                                  Load
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Template Preview Modal */}
            <AnimatePresence>
              {showPreview && selectedTemplate && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                  onClick={() => setShowPreview(false)}
                >
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-slate-800 rounded-xl border border-slate-700 max-w-4xl max-h-[90vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="p-6">
                      <WorkflowPreview
                        template={selectedTemplate}
                        onApply={() => {
                          handleTemplateSelect(selectedTemplate);
                          setShowPreview(false);
                        }}
                        onCustomize={() => {
                          handleTemplateSelect(selectedTemplate);
                          setShowPreview(false);
                        }}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
