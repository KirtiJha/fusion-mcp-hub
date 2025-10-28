"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Trash2,
  Save,
  X,
  Code,
  FileText,
  Settings,
  Package,
  GitBranch,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { MCPServer, Tool, SetupStep } from "@/types/community";

interface AdminServerEditProps {
  server: MCPServer;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedServer: MCPServer) => void;
}

export function AdminServerEdit({
  server,
  isOpen,
  onClose,
  onUpdate,
}: AdminServerEditProps) {
  const [formData, setFormData] = useState<Partial<MCPServer>>(server);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");

  // Reset form when server changes
  useEffect(() => {
    setFormData(server);
  }, [server]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const response = await fetch(`/api/admin/servers/${server.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to update server");
      }

      const result = await response.json();
      toast.success("Server updated successfully!");
      onUpdate(result.data);
      onClose();
    } catch (error) {
      console.error("Error saving server:", error);
      toast.error((error as Error).message || "Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  // Tool management
  const addTool = () => {
    setFormData({
      ...formData,
      tools: [
        ...(formData.tools || []),
        { name: "", description: "", parameters: [], example: "" },
      ],
    });
  };

  const updateTool = (
    index: number,
    field: keyof Tool,
    value: string | string[]
  ) => {
    const updatedTools = [...(formData.tools || [])];
    updatedTools[index] = { ...updatedTools[index], [field]: value };
    setFormData({ ...formData, tools: updatedTools });
  };

  const removeTool = (index: number) => {
    const updatedTools = [...(formData.tools || [])];
    updatedTools.splice(index, 1);
    setFormData({ ...formData, tools: updatedTools });
  };

  // Setup instructions management
  const addSetupStep = () => {
    const currentSteps = formData.setupInstructions || [];
    setFormData({
      ...formData,
      setupInstructions: [
        ...currentSteps,
        { step: currentSteps.length + 1, title: "", description: "", code: "" },
      ],
    });
  };

  const updateSetupStep = (
    index: number,
    field: keyof SetupStep,
    value: string | number
  ) => {
    const updatedSteps = [...(formData.setupInstructions || [])];
    updatedSteps[index] = { ...updatedSteps[index], [field]: value };
    setFormData({ ...formData, setupInstructions: updatedSteps });
  };

  const removeSetupStep = (index: number) => {
    const updatedSteps = [...(formData.setupInstructions || [])];
    updatedSteps.splice(index, 1);
    // Renumber remaining steps
    updatedSteps.forEach((step, i) => {
      step.step = i + 1;
    });
    setFormData({ ...formData, setupInstructions: updatedSteps });
  };

  // Array field management (features, useCases, tags)
  const addArrayItem = (
    field: "features" | "useCases" | "tags",
    value: string
  ) => {
    if (!value.trim()) return;
    setFormData({
      ...formData,
      [field]: [...(formData[field] || []), value.trim()],
    });
  };

  const removeArrayItem = (
    field: "features" | "useCases" | "tags",
    index: number
  ) => {
    const updated = [...(formData[field] || [])];
    updated.splice(index, 1);
    setFormData({ ...formData, [field]: updated });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Edit Server: {server.name}
          </DialogTitle>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex-1 overflow-hidden flex flex-col"
        >
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="basic">
              <Package className="w-4 h-4 mr-2" />
              Basic
            </TabsTrigger>
            <TabsTrigger value="tools">
              <Code className="w-4 h-4 mr-2" />
              Tools
            </TabsTrigger>
            <TabsTrigger value="installation">
              <FileText className="w-4 h-4 mr-2" />
              Installation
            </TabsTrigger>
            <TabsTrigger value="details">
              <Settings className="w-4 h-4 mr-2" />
              Details
            </TabsTrigger>
            <TabsTrigger value="metadata">
              <GitBranch className="w-4 h-4 mr-2" />
              Metadata
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto mt-4">
            {/* Basic Information Tab */}
            <TabsContent value="basic" className="space-y-4 mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Server name, description, and core details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Server Name *</Label>
                      <Input
                        id="name"
                        value={formData.name || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="My Awesome Server"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="version">Version</Label>
                      <Input
                        id="version"
                        value={formData.version || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, version: e.target.value })
                        }
                        placeholder="1.0.0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={formData.description || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      placeholder="Describe what this server does..."
                      rows={4}
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="language">Language</Label>
                      <Input
                        id="language"
                        value={formData.language || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, language: e.target.value })
                        }
                        placeholder="TypeScript"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        value={formData.category || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        placeholder="Development"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hostingType">Hosting Type</Label>
                      <select
                        id="hostingType"
                        title="Hosting Type"
                        value={formData.hostingType || "local"}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            hostingType: e.target.value as "local" | "remote" | "both",
                          })
                        }
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      >
                        <option value="local">Local</option>
                        <option value="remote">Remote</option>
                        <option value="both">Both</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="license">License</Label>
                      <Input
                        id="license"
                        value={formData.license || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, license: e.target.value })
                        }
                        placeholder="MIT"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="githubUrl">GitHub URL</Label>
                      <Input
                        id="githubUrl"
                        value={formData.githubUrl || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            githubUrl: e.target.value,
                          })
                        }
                        placeholder="https://github.com/user/repo"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="npmPackage">NPM Package</Label>
                      <Input
                        id="npmPackage"
                        value={formData.npmPackage || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            npmPackage: e.target.value,
                          })
                        }
                        placeholder="@scope/package-name"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tools Tab */}
            <TabsContent value="tools" className="space-y-4 mt-0">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Server Tools</CardTitle>
                      <CardDescription>
                        Define the tools and functions this server provides
                      </CardDescription>
                    </div>
                    <Button onClick={addTool} size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Tool
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(formData.tools || []).map((tool, index) => (
                    <Card key={index} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label>Tool Name</Label>
                                <Input
                                  value={tool.name}
                                  onChange={(e) =>
                                    updateTool(index, "name", e.target.value)
                                  }
                                  placeholder="query_records"
                                />
                              </div>
                              <div>
                                <Label>Parameters (comma-separated)</Label>
                                <Input
                                  value={tool.parameters.join(", ")}
                                  onChange={(e) =>
                                    updateTool(
                                      index,
                                      "parameters",
                                      e.target.value
                                        .split(",")
                                        .map((p) => p.trim())
                                    )
                                  }
                                  placeholder="objectName, fields, whereClause"
                                />
                              </div>
                            </div>
                            <div>
                              <Label>Description</Label>
                              <Textarea
                                value={tool.description}
                                onChange={(e) =>
                                  updateTool(
                                    index,
                                    "description",
                                    e.target.value
                                  )
                                }
                                placeholder="What this tool does..."
                                rows={2}
                              />
                            </div>
                            <div>
                              <Label>Example (optional)</Label>
                              <Textarea
                                value={tool.example || ""}
                                onChange={(e) =>
                                  updateTool(index, "example", e.target.value)
                                }
                                placeholder="Example usage..."
                                rows={2}
                              />
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeTool(index)}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {(formData.tools || []).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Code className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>
                        No tools defined yet. Click &quot;Add Tool&quot; to get
                        started.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Installation Tab */}
            <TabsContent value="installation" className="space-y-4 mt-0">
              {/* Local Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle>Local Installation Configuration</CardTitle>
                  <CardDescription>
                    Configuration for local installation (hostingType: local or both)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="localPrerequisites">
                      Local Prerequisites (optional)
                    </Label>
                    <Textarea
                      id="localPrerequisites"
                      value={formData.configurationJson?.local?.prerequisites || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          configurationJson: {
                            ...formData.configurationJson,
                            local: {
                              ...formData.configurationJson?.local,
                              prerequisites: e.target.value,
                              configJson: formData.configurationJson?.local?.configJson || "",
                            },
                          },
                        })
                      }
                      placeholder="Prerequisites or instructions before installation..."
                      rows={3}
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="localConfigJson">
                      Local Configuration JSON *
                    </Label>
                    <Textarea
                      id="localConfigJson"
                      value={formData.configurationJson?.local?.configJson || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          configurationJson: {
                            ...formData.configurationJson,
                            local: {
                              ...formData.configurationJson?.local,
                              configJson: e.target.value,
                              prerequisites: formData.configurationJson?.local?.prerequisites || "",
                            },
                          },
                        })
                      }
                      placeholder={`{\n  "mcpServers": {\n    "${server.id}": {\n      "command": "npx",\n      "args": ["-y", "@username/${server.id}"],\n      "env": {}\n    }\n  }\n}`}
                      rows={10}
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      The JSON configuration to add to MCP client config files
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="localNotes">
                      Additional Notes (optional)
                    </Label>
                    <Textarea
                      id="localNotes"
                      value={formData.configurationJson?.local?.notes || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          configurationJson: {
                            ...formData.configurationJson,
                            local: {
                              ...formData.configurationJson?.local,
                              notes: e.target.value,
                              configJson: formData.configurationJson?.local?.configJson || "",
                              prerequisites: formData.configurationJson?.local?.prerequisites || "",
                            },
                          },
                        })
                      }
                      placeholder="Environment variables, additional setup notes..."
                      rows={3}
                      className="font-mono text-sm"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Remote Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle>Remote Installation Configuration</CardTitle>
                  <CardDescription>
                    Configuration for remote installation (hostingType: remote or both)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="httpEndpoint">
                      HTTP Endpoint
                    </Label>
                    <Input
                      id="httpEndpoint"
                      value={formData.httpEndpoint || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          httpEndpoint: e.target.value,
                        })
                      }
                      placeholder="https://your-server.com/mcp"
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      Remote HTTP endpoint URL for the server
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="supportsHttp"
                      checked={formData.supportsHttp || false}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          supportsHttp: e.target.checked,
                        })
                      }
                      className="rounded border-gray-300"
                      aria-label="Supports HTTP transport"
                    />
                    <Label htmlFor="supportsHttp" className="cursor-pointer">
                      Supports HTTP transport
                    </Label>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="remotePrerequisites">
                      Remote Prerequisites (optional)
                    </Label>
                    <Textarea
                      id="remotePrerequisites"
                      value={formData.configurationJson?.remote?.prerequisites || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          configurationJson: {
                            ...formData.configurationJson,
                            remote: {
                              ...formData.configurationJson?.remote,
                              prerequisites: e.target.value,
                              configJson: formData.configurationJson?.remote?.configJson || "",
                            },
                          },
                        })
                      }
                      placeholder="Prerequisites or setup instructions for remote..."
                      rows={3}
                      className="font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="remoteConfigJson">
                      Remote Configuration JSON *
                    </Label>
                    <Textarea
                      id="remoteConfigJson"
                      value={formData.configurationJson?.remote?.configJson || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          configurationJson: {
                            ...formData.configurationJson,
                            remote: {
                              ...formData.configurationJson?.remote,
                              configJson: e.target.value,
                              prerequisites: formData.configurationJson?.remote?.prerequisites || "",
                            },
                          },
                        })
                      }
                      placeholder={`{\n  "mcpServers": {\n    "${server.id}": {\n      "type": "http",\n      "url": "${formData.httpEndpoint || "https://server-url/mcp"}",\n      "headers": {\n        "Authorization": "Bearer YOUR_TOKEN"\n      }\n    }\n  }\n}`}
                      rows={10}
                      className="font-mono text-sm"
                    />
                    <p className="text-xs text-muted-foreground">
                      The JSON configuration for remote connection
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="remoteNotes">
                      Additional Notes (optional)
                    </Label>
                    <Textarea
                      id="remoteNotes"
                      value={formData.configurationJson?.remote?.notes || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          configurationJson: {
                            ...formData.configurationJson,
                            remote: {
                              ...formData.configurationJson?.remote,
                              notes: e.target.value,
                              configJson: formData.configurationJson?.remote?.configJson || "",
                              prerequisites: formData.configurationJson?.remote?.prerequisites || "",
                            },
                          },
                        })
                      }
                      placeholder="API keys, authentication details, additional notes..."
                      rows={3}
                      className="font-mono text-sm"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Setup Instructions */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Setup Instructions</CardTitle>
                      <CardDescription>
                        Step-by-step installation guide (shown as additional steps)
                      </CardDescription>
                    </div>
                    <Button onClick={addSetupStep} size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Step
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(formData.setupInstructions || []).map((step, index) => (
                    <Card key={index} className="border-l-4 border-l-green-500">
                      <CardContent className="pt-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 space-y-3">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className="text-lg">
                                Step {step.step}
                              </Badge>
                              <Input
                                value={step.title}
                                onChange={(e) =>
                                  updateSetupStep(
                                    index,
                                    "title",
                                    e.target.value
                                  )
                                }
                                placeholder="Step title..."
                                className="flex-1"
                              />
                            </div>
                            <div>
                              <Label>Description</Label>
                              <Textarea
                                value={step.description}
                                onChange={(e) =>
                                  updateSetupStep(
                                    index,
                                    "description",
                                    e.target.value
                                  )
                                }
                                placeholder="Describe this step..."
                                rows={2}
                              />
                            </div>
                            <div>
                              <Label>Code (optional)</Label>
                              <Textarea
                                value={step.code || ""}
                                onChange={(e) =>
                                  updateSetupStep(index, "code", e.target.value)
                                }
                                placeholder="npm install package-name"
                                rows={3}
                                className="font-mono text-sm"
                              />
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSetupStep(index)}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {(formData.setupInstructions || []).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>
                        No setup instructions yet. Click &quot;Add Step&quot; to
                        create installation guide.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Details Tab - Features & Use Cases */}
            <TabsContent value="details" className="space-y-4 mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Features</CardTitle>
                  <CardDescription>
                    Key features this server provides
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a feature..."
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            addArrayItem("features", e.currentTarget.value);
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                      <Button
                        onClick={(e) => {
                          const input = e.currentTarget
                            .previousSibling as HTMLInputElement;
                          addArrayItem("features", input.value);
                          input.value = "";
                        }}
                      >
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(formData.features || []).map((feature, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="gap-1"
                        >
                          <CheckCircle className="w-3 h-3" />
                          {feature}
                          <X
                            className="w-3 h-3 cursor-pointer hover:text-red-500"
                            onClick={() => removeArrayItem("features", index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Use Cases</CardTitle>
                  <CardDescription>
                    Common scenarios where this server is useful
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a use case..."
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            addArrayItem("useCases", e.currentTarget.value);
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                      <Button
                        onClick={(e) => {
                          const input = e.currentTarget
                            .previousSibling as HTMLInputElement;
                          addArrayItem("useCases", input.value);
                          input.value = "";
                        }}
                      >
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(formData.useCases || []).map((useCase, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="gap-1"
                        >
                          <AlertCircle className="w-3 h-3" />
                          {useCase}
                          <X
                            className="w-3 h-3 cursor-pointer hover:text-red-500"
                            onClick={() => removeArrayItem("useCases", index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Metadata Tab */}
            <TabsContent value="metadata" className="space-y-4 mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Tags & Categorization</CardTitle>
                  <CardDescription>
                    Help users discover your server
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a tag..."
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            addArrayItem("tags", e.currentTarget.value);
                            e.currentTarget.value = "";
                          }
                        }}
                      />
                      <Button
                        onClick={(e) => {
                          const input = e.currentTarget
                            .previousSibling as HTMLInputElement;
                          addArrayItem("tags", input.value);
                          input.value = "";
                        }}
                      >
                        Add Tag
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(formData.tags || []).map((tag, index) => (
                        <Badge key={index} variant="outline" className="gap-1">
                          {tag}
                          <X
                            className="w-3 h-3 cursor-pointer hover:text-red-500"
                            onClick={() => removeArrayItem("tags", index)}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Author Information</CardTitle>
                  <CardDescription>Server author details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Author Name</Label>
                      <Input
                        value={formData.author?.name || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            author: {
                              ...formData.author,
                              name: e.target.value,
                            },
                          })
                        }
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Author Email</Label>
                      <Input
                        value={formData.author?.email || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            author: {
                              name: formData.author?.name || "",
                              email: e.target.value,
                              githubUsername: formData.author?.githubUsername,
                              avatarUrl: formData.author?.avatarUrl,
                            },
                          })
                        }
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>GitHub Username</Label>
                      <Input
                        value={formData.author?.githubUsername || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            author: {
                              name: formData.author?.name || "",
                              email: formData.author?.email,
                              githubUsername: e.target.value,
                              avatarUrl: formData.author?.avatarUrl,
                            },
                          })
                        }
                        placeholder="johndoe"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Avatar URL</Label>
                      <Input
                        value={formData.author?.avatarUrl || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            author: {
                              name: formData.author?.name || "",
                              email: formData.author?.email,
                              githubUsername: formData.author?.githubUsername,
                              avatarUrl: e.target.value,
                            },
                          })
                        }
                        placeholder="https://..."
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            <AlertCircle className="w-4 h-4 inline mr-1" />
            Changes will be reflected immediately for all users
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>Saving...</>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
