"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { WorkflowTemplate, CompositionServer } from "@/types/composition";
import {
  X,
  Plus,
  Server,
  Info,
  CheckCircle2,
  Settings,
  Workflow,
} from "lucide-react";
import { toast } from "sonner";
import { useServers } from "@/hooks/useServers";
import { cn } from "@/lib/utils";

interface TemplateFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  template?: WorkflowTemplate | null; // For editing
}

const CATEGORIES = [
  "Development",
  "DevOps",
  "Data",
  "Collaboration",
  "Content",
  "Operations",
  "Administration",
  "Testing",
];

const ICONS = [
  "🐛",
  "✨",
  "📊",
  "🚀",
  "👥",
  "📝",
  "🔄",
  "🎯",
  "⚙️",
  "🔧",
  "📦",
  "🤝",
];

const COMPLEXITIES = ["beginner", "intermediate", "advanced"] as const;

export function TemplateFormModal({
  isOpen,
  onClose,
  onSuccess,
  template,
}: TemplateFormModalProps) {
  const { servers: availableServers } = useServers();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    category: string;
    icon: string;
    color: string;
    complexity: "beginner" | "intermediate" | "advanced";
    estimatedTime: string;
    tags: string[];
    useCases: string[];
    servers: CompositionServer[];
  }>({
    name: "",
    description: "",
    category: "",
    icon: "✨",
    color: "from-blue-500 to-purple-500",
    complexity: "intermediate",
    estimatedTime: "",
    tags: [],
    useCases: [],
    servers: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [useCaseInput, setUseCaseInput] = useState("");
  const [selectedServerIds, setSelectedServerIds] = useState<string[]>([]);
  const [serverToolSelections, setServerToolSelections] = useState<
    Record<string, string[]>
  >({});

  const normalizeKey = (value?: string | null) =>
    value?.toLowerCase().replace(/[^a-z0-9]/g, "") ?? "";

  const steps = [
    { id: 1, name: "Basic Info", icon: Info },
    { id: 2, name: "Configuration", icon: Settings },
    { id: 3, name: "Servers & Tools", icon: Workflow },
  ];

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(1);
      return;
    }

    if (template) {
      const normalizedServers = (template.servers || []).map(
        (server, index) => {
          const templateIdKey = normalizeKey(server.serverId);
          const templateNameKey = normalizeKey(server.serverName);

          const matchedServer = availableServers?.find((available) => {
            const availableIdKey = normalizeKey(available.id);
            const availableNameKey = normalizeKey(available.name);

            return (
              availableIdKey === templateIdKey ||
              availableIdKey === templateNameKey ||
              availableNameKey === templateIdKey ||
              availableNameKey === templateNameKey ||
              (templateIdKey &&
                (availableIdKey.includes(templateIdKey) ||
                  availableNameKey.includes(templateIdKey))) ||
              (templateNameKey &&
                (availableIdKey.includes(templateNameKey) ||
                  availableNameKey.includes(templateNameKey)))
            );
          });

          const resolvedId = matchedServer?.id ?? server.serverId;
          const resolvedName = matchedServer?.name ?? server.serverName;

          return {
            ...server,
            serverId: resolvedId,
            serverName: resolvedName,
            position: server.position ?? {
              x: 100 + index * 150,
              y: 100,
            },
            selectedTools: server.selectedTools || [],
          };
        }
      );

      setFormData({
        name: template.name,
        description: template.description,
        category: template.category,
        icon: template.icon,
        color: template.color,
        complexity: template.complexity,
        estimatedTime: template.estimatedTime,
        tags: template.tags || [],
        useCases: template.useCases || [],
        servers: normalizedServers,
      });

      const serverIds = normalizedServers.map((server) => server.serverId);
      setSelectedServerIds(serverIds);

      const toolSelections = normalizedServers.reduce<Record<string, string[]>>(
        (acc, server) => {
          acc[server.serverId] = server.selectedTools || [];
          return acc;
        },
        {}
      );
      setServerToolSelections(toolSelections);
    } else {
      setFormData({
        name: "",
        description: "",
        category: "",
        icon: "✨",
        color: "from-blue-500 to-purple-500",
        complexity: "intermediate",
        estimatedTime: "",
        tags: [],
        useCases: [],
        servers: [],
      });
      setSelectedServerIds([]);
      setServerToolSelections({});
    }
  }, [template, isOpen, availableServers]);

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()],
      });
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((t) => t !== tag),
    });
  };

  const handleAddUseCase = () => {
    if (
      useCaseInput.trim() &&
      !formData.useCases.includes(useCaseInput.trim())
    ) {
      setFormData({
        ...formData,
        useCases: [...formData.useCases, useCaseInput.trim()],
      });
      setUseCaseInput("");
    }
  };

  const handleRemoveUseCase = (useCase: string) => {
    setFormData({
      ...formData,
      useCases: formData.useCases.filter((uc) => uc !== useCase),
    });
  };

  // Server and tool selection handlers
  const handleServerToggle = (serverId: string, serverName: string) => {
    if (selectedServerIds.includes(serverId)) {
      // Remove server
      setSelectedServerIds(selectedServerIds.filter((id) => id !== serverId));
      const newToolSelections = { ...serverToolSelections };
      delete newToolSelections[serverId];
      setServerToolSelections(newToolSelections);
      setFormData({
        ...formData,
        servers: formData.servers.filter((s) => s.serverId !== serverId),
      });
    } else {
      // Add server
      setSelectedServerIds([...selectedServerIds, serverId]);
      setServerToolSelections({
        ...serverToolSelections,
        [serverId]: [],
      });
      setFormData({
        ...formData,
        servers: [
          ...formData.servers,
          {
            serverId,
            serverName,
            required: true,
            selectedTools: [],
            position: { x: 100 + formData.servers.length * 150, y: 100 },
          },
        ],
      });
    }
  };

  const handleToolToggle = (serverId: string, toolName: string) => {
    const currentTools = serverToolSelections[serverId] || [];
    const newTools = currentTools.includes(toolName)
      ? currentTools.filter((t) => t !== toolName)
      : [...currentTools, toolName];

    setServerToolSelections({
      ...serverToolSelections,
      [serverId]: newTools,
    });

    // Update formData servers
    setFormData({
      ...formData,
      servers: formData.servers.map((s) =>
        s.serverId === serverId ? { ...s, selectedTools: newTools } : s
      ),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validation
      if (!formData.name.trim()) {
        toast.error("Template name is required");
        return;
      }
      if (!formData.description.trim()) {
        toast.error("Description is required");
        return;
      }
      if (!formData.category) {
        toast.error("Category is required");
        return;
      }

      const url = template
        ? `/api/composition/templates/${template.id}`
        : "/api/composition/templates";
      const method = template ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          servers: formData.servers,
          connections: template?.connections || [],
          isOfficial: false,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(
          template
            ? "Template updated successfully"
            : "Template created successfully"
        );
        onSuccess();
        onClose();
      } else {
        toast.error(result.error || "Failed to save template");
      }
    } catch (error) {
      console.error("Error saving template:", error);
      toast.error("Failed to save template");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden bg-slate-800 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-white">
            {template ? "Edit Template" : "Create New Template"}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            {template
              ? "Update your workflow template details"
              : "Create a new workflow template to share with the community"}
          </DialogDescription>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-6 px-8">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;

            return (
              <div key={step.id} className="flex items-center flex-1">
                <button
                  type="button"
                  onClick={() => setCurrentStep(step.id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                    isActive && "bg-blue-600/20 border border-blue-500",
                    isCompleted && "bg-green-600/20 border border-green-500",
                    !isActive &&
                      !isCompleted &&
                      "bg-slate-700/50 border border-slate-600"
                  )}
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center",
                      isActive && "bg-blue-600",
                      isCompleted && "bg-green-600",
                      !isActive && !isCompleted && "bg-slate-600"
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    ) : (
                      <StepIcon className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-sm font-medium",
                      isActive && "text-blue-400",
                      isCompleted && "text-green-400",
                      !isActive && !isCompleted && "text-slate-400"
                    )}
                  >
                    {step.name}
                  </span>
                </button>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      "flex-1 h-0.5 mx-2",
                      currentStep > step.id ? "bg-green-500" : "bg-slate-600"
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="max-h-[calc(90vh-16rem)] overflow-y-auto px-1">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                {/* Template Name */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-slate-200">
                    Template Name *
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g., Bug Fix Pipeline"
                    className="bg-slate-700/50 border-slate-600 text-slate-200"
                    required
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-slate-200">
                    Description *
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Describe what this template does..."
                    className="bg-slate-700/50 border-slate-600 text-slate-200 min-h-[120px]"
                    required
                  />
                </div>

                {/* Category and Icon */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-slate-200">
                      Category *
                    </Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        setFormData({ ...formData, category: value })
                      }
                    >
                      <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        {CATEGORIES.map((cat) => (
                          <SelectItem
                            key={cat}
                            value={cat}
                            className="text-slate-200"
                          >
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="icon" className="text-slate-200">
                      Icon
                    </Label>
                    <Select
                      value={formData.icon}
                      onValueChange={(value) =>
                        setFormData({ ...formData, icon: value })
                      }
                    >
                      <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        {ICONS.map((icon) => (
                          <SelectItem
                            key={icon}
                            value={icon}
                            className="text-2xl"
                          >
                            {icon}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Configuration */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                {/* Complexity and Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="complexity" className="text-slate-200">
                      Complexity
                    </Label>
                    <Select
                      value={formData.complexity}
                      onValueChange={(value: (typeof COMPLEXITIES)[number]) =>
                        setFormData({ ...formData, complexity: value })
                      }
                    >
                      <SelectTrigger className="bg-slate-700/50 border-slate-600 text-slate-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        {COMPLEXITIES.map((level) => (
                          <SelectItem
                            key={level}
                            value={level}
                            className="text-slate-200 capitalize"
                          >
                            {level}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time" className="text-slate-200">
                      Estimated Time
                    </Label>
                    <Input
                      id="time"
                      value={formData.estimatedTime}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          estimatedTime: e.target.value,
                        })
                      }
                      placeholder="e.g., 15 mins"
                      className="bg-slate-700/50 border-slate-600 text-slate-200"
                    />
                  </div>
                </div>

                {/* Tags */}
                <div className="space-y-2">
                  <Label htmlFor="tags" className="text-slate-200">
                    Tags
                  </Label>
                  <div className="flex space-x-2">
                    <Input
                      id="tags"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder="Add a tag..."
                      className="bg-slate-700/50 border-slate-600 text-slate-200"
                    />
                    <Button
                      type="button"
                      onClick={handleAddTag}
                      variant="outline"
                      size="sm"
                      className="border-slate-600"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="bg-slate-700/50 text-slate-300 border-slate-600"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-2 hover:text-red-400"
                          aria-label="Remove tag"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Use Cases */}
                <div className="space-y-2">
                  <Label htmlFor="useCases" className="text-slate-200">
                    Use Cases
                  </Label>
                  <div className="flex space-x-2">
                    <Input
                      id="useCases"
                      value={useCaseInput}
                      onChange={(e) => setUseCaseInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddUseCase();
                        }
                      }}
                      placeholder="Add a use case..."
                      className="bg-slate-700/50 border-slate-600 text-slate-200"
                    />
                    <Button
                      type="button"
                      onClick={handleAddUseCase}
                      variant="outline"
                      size="sm"
                      className="border-slate-600"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="space-y-2 mt-2">
                    {formData.useCases.map((useCase) => (
                      <div
                        key={useCase}
                        className="flex items-center justify-between bg-slate-700/30 p-2 rounded border border-slate-600"
                      >
                        <span className="text-slate-300 text-sm">
                          {useCase}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveUseCase(useCase)}
                          className="text-slate-400 hover:text-red-400"
                          aria-label="Remove use case"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Servers & Tools - Compact Grid Layout */}
            {currentStep === 3 && (
              <div className="space-y-4 animate-in fade-in-50 duration-300">
                <div className="bg-slate-700/30 border border-slate-600 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Server className="w-5 h-5 text-blue-400" />
                    <h3 className="text-lg font-medium text-slate-200">
                      Select MCP Servers & Tools
                    </h3>
                  </div>
                  <p className="text-sm text-slate-400 mb-4">
                    Choose which servers and their tools this template will use
                  </p>

                  {availableServers && availableServers.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {availableServers.map((server) => {
                        const isSelected = selectedServerIds.includes(
                          server.id
                        );
                        const selectedTools =
                          serverToolSelections[server.id] || [];
                        const toolCount = server.tools?.length || 0;

                        return (
                          <div
                            key={server.id}
                            className={cn(
                              "border rounded-lg p-4 transition-all cursor-pointer",
                              isSelected
                                ? "border-blue-500 bg-blue-600/10"
                                : "border-slate-600 bg-slate-700/20 hover:border-slate-500"
                            )}
                            onClick={() =>
                              handleServerToggle(server.id, server.name)
                            }
                          >
                            <div className="flex items-start gap-3 mb-3">
                              <Checkbox
                                id={`server-${server.id}`}
                                checked={isSelected}
                                onCheckedChange={() =>
                                  handleServerToggle(server.id, server.name)
                                }
                                onClick={(e) => e.stopPropagation()}
                                className="mt-1"
                              />
                              <div className="flex-1 min-w-0">
                                <h4 className="text-slate-200 font-medium truncate">
                                  {server.name}
                                </h4>
                                {server.description && (
                                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                                    {server.description}
                                  </p>
                                )}
                                <p className="text-xs text-slate-500 mt-1">
                                  {toolCount} tool{toolCount !== 1 ? "s" : ""}{" "}
                                  available
                                </p>
                              </div>
                            </div>

                            {/* Compact Tool Selection */}
                            {isSelected &&
                              server.tools &&
                              server.tools.length > 0 && (
                                <div
                                  className="mt-3 pt-3 border-t border-slate-600"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <p className="text-xs font-medium text-slate-300 mb-2">
                                    Select Tools ({selectedTools.length}/
                                    {toolCount}):
                                  </p>
                                  <div className="max-h-32 overflow-y-auto space-y-1.5 pr-2">
                                    {server.tools.map((tool) => (
                                      <label
                                        key={tool.name}
                                        className="flex items-start gap-2 p-2 rounded hover:bg-slate-600/30 cursor-pointer group"
                                      >
                                        <Checkbox
                                          id={`tool-${server.id}-${tool.name}`}
                                          checked={selectedTools.includes(
                                            tool.name
                                          )}
                                          onCheckedChange={() =>
                                            handleToolToggle(
                                              server.id,
                                              tool.name
                                            )
                                          }
                                          className="mt-0.5"
                                        />
                                        <div className="flex-1 min-w-0">
                                          <span className="text-xs text-slate-300 block truncate">
                                            {tool.name}
                                          </span>
                                          {tool.description && (
                                            <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                                              {tool.description}
                                            </span>
                                          )}
                                        </div>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Server className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                      <p className="text-sm text-slate-400">
                        No MCP servers available. Connect servers first.
                      </p>
                    </div>
                  )}

                  {/* Selected Summary */}
                  {selectedServerIds.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-600">
                      <p className="text-sm text-slate-300 mb-2">
                        <strong>{selectedServerIds.length}</strong> server
                        {selectedServerIds.length !== 1 ? "s" : ""} selected
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {formData.servers.map((server) => {
                          const toolCount = server.selectedTools?.length || 0;
                          return (
                            <Badge
                              key={server.serverId}
                              variant="outline"
                              className="bg-blue-600/20 border-blue-500 text-blue-300"
                            >
                              {server.serverName} ({toolCount} tool
                              {toolCount !== 1 ? "s" : ""})
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-700">
            <div className="flex gap-2">
              {currentStep > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="border-slate-600 text-slate-300"
                >
                  Previous
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="border-slate-600 text-slate-300"
              >
                Cancel
              </Button>
              {currentStep < 3 ? (
                <Button
                  type="button"
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
                >
                  Next Step
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
                >
                  {isSubmitting
                    ? "Saving..."
                    : template
                    ? "Update Template"
                    : "Create Template"}
                </Button>
              )}
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
