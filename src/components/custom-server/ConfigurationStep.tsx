"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { ArrowLeft, ArrowRight, Settings, Server, Globe } from "lucide-react";
import { CustomServerConfig } from "@/types/custom-server";
import { MCPServerSetupRequirements } from "./MCPServerSetupRequirements";

interface ConfigurationStepProps {
  config: Partial<CustomServerConfig>;
  onConfigUpdate: (config: Partial<CustomServerConfig>) => void;
  onNext: () => void;
  onBack: () => void;
}

const ICON_OPTIONS = [
  { value: "🔧", label: "🔧 Wrench" },
  { value: "⚡", label: "⚡ Lightning" },
  { value: "🚀", label: "🚀 Rocket" },
  { value: "🔗", label: "🔗 Link" },
  { value: "🛠️", label: "🛠️ Tools" },
  { value: "🎯", label: "🎯 Target" },
  { value: "🔮", label: "🔮 Crystal Ball" },
  { value: "⭐", label: "⭐ Star" },
  { value: "💫", label: "💫 Sparkle" },
  { value: "🌟", label: "🌟 Glowing Star" },
];

const COLOR_OPTIONS = [
  {
    value: "from-purple-500 to-indigo-600",
    label: "Purple to Indigo",
    preview: "bg-gradient-to-r from-purple-500 to-indigo-600",
  },
  {
    value: "from-blue-500 to-cyan-600",
    label: "Blue to Cyan",
    preview: "bg-gradient-to-r from-blue-500 to-cyan-600",
  },
  {
    value: "from-green-500 to-emerald-600",
    label: "Green to Emerald",
    preview: "bg-gradient-to-r from-green-500 to-emerald-600",
  },
  {
    value: "from-orange-500 to-red-600",
    label: "Orange to Red",
    preview: "bg-gradient-to-r from-orange-500 to-red-600",
  },
  {
    value: "from-pink-500 to-rose-600",
    label: "Pink to Rose",
    preview: "bg-gradient-to-r from-pink-500 to-rose-600",
  },
  {
    value: "from-violet-500 to-purple-600",
    label: "Violet to Purple",
    preview: "bg-gradient-to-r from-violet-500 to-purple-600",
  },
  {
    value: "from-indigo-500 to-blue-600",
    label: "Indigo to Blue",
    preview: "bg-gradient-to-r from-indigo-500 to-blue-600",
  },
  {
    value: "from-slate-500 to-gray-600",
    label: "Slate to Gray",
    preview: "bg-gradient-to-r from-slate-500 to-gray-600",
  },
];

const CATEGORY_OPTIONS = [
  "Custom Integration",
  "Data Processing",
  "Content Management",
  "File Management",
  "Communication",
  "Analytics",
  "Development Tools",
  "Business Operations",
  "AI & Machine Learning",
  "Other",
];

export function ConfigurationStep({
  config,
  onConfigUpdate,
  onNext,
  onBack,
}: ConfigurationStepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (
    field: string,
    value: string | number | boolean
  ) => {
    onConfigUpdate({ [field]: value });
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleDeploymentConfigChange = (
    field: string,
    value: string | number
  ) => {
    onConfigUpdate({
      deploymentConfig: {
        type: config.deploymentConfig?.type || "local",
        port: config.deploymentConfig?.port || 4000,
        bridgePort: config.deploymentConfig?.bridgePort || 4001,
        healthEndpoint: config.deploymentConfig?.healthEndpoint || "/health",
        toolsEndpoint: config.deploymentConfig?.toolsEndpoint || "/tools",
        ...config.deploymentConfig,
        [field]: value,
      },
    });
  };

  const validateAndProceed = () => {
    const newErrors: Record<string, string> = {};

    if (!config.name || config.name.trim().length < 3) {
      newErrors.name = "Server name must be at least 3 characters long";
    }

    if (!config.description || config.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters long";
    }

    if (
      !config.deploymentConfig?.port ||
      config.deploymentConfig.port < 1000 ||
      config.deploymentConfig.port > 65535
    ) {
      newErrors.port = "Port must be between 1000 and 65535";
    }

    if (
      !config.deploymentConfig?.bridgePort ||
      config.deploymentConfig.bridgePort < 1000 ||
      config.deploymentConfig.bridgePort > 65535
    ) {
      newErrors.bridgePort = "Bridge port must be between 1000 and 65535";
    }

    if (config.deploymentConfig?.port === config.deploymentConfig?.bridgePort) {
      newErrors.bridgePort = "Bridge port must be different from server port";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      onNext();
    }
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-white flex items-center gap-2 text-base">
            <Settings className="w-4 h-4 text-purple-400" />
            Configure Your Custom Server
          </CardTitle>
          <p className="text-slate-400 text-sm">
            Set up the basic configuration for your custom MCP server.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Basic Information */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-white">
                Basic Information
              </h3>

              <div className="space-y-1.5">
                <Label htmlFor="server-name" className="text-slate-300 text-sm">
                  Server Name *
                </Label>
                <Input
                  id="server-name"
                  placeholder="My Custom MCP Server"
                  value={config.name || ""}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className={`bg-slate-700 border-slate-600 text-white text-sm h-9 ${
                    errors.name ? "border-red-500" : ""
                  }`}
                />
                {errors.name && (
                  <p className="text-xs text-red-400">{errors.name}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-slate-300 text-sm">
                  Description *
                </Label>
                <Textarea
                  id="description"
                  placeholder="Describe what your custom server does..."
                  value={config.description || ""}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                  className={`bg-slate-700 border-slate-600 text-white text-sm min-h-20 ${
                    errors.description ? "border-red-500" : ""
                  }`}
                />
                {errors.description && (
                  <p className="text-xs text-red-400">{errors.description}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category" className="text-slate-300 text-sm">
                  Category
                </Label>
                <Select
                  value={config.category || "Custom Integration"}
                  onValueChange={(value) =>
                    handleInputChange("category", value)
                  }
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white text-sm h-9">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-600">
                    {CATEGORY_OPTIONS.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Appearance */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-white">Appearance</h3>

              <div className="space-y-1.5">
                <Label htmlFor="icon" className="text-slate-300 text-sm">
                  Icon
                </Label>
                <Select
                  value={config.icon || "🔧"}
                  onValueChange={(value) => handleInputChange("icon", value)}
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white text-sm h-9">
                    <SelectValue placeholder="Select icon" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-600">
                    {ICON_OPTIONS.map((icon) => (
                      <SelectItem key={icon.value} value={icon.value} className="text-sm">
                        {icon.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="color" className="text-slate-300 text-sm">
                  Color Theme
                </Label>
                <Select
                  value={config.color || "from-purple-500 to-indigo-600"}
                  onValueChange={(value) => handleInputChange("color", value)}
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white text-sm h-9">
                    <SelectValue placeholder="Select color theme" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-600">
                    {COLOR_OPTIONS.map((color) => (
                      <SelectItem key={color.value} value={color.value} className="text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded ${color.preview}`} />
                          {color.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Preview */}
              <div className="p-3 bg-slate-700/30 rounded-lg">
                <p className="text-xs text-slate-300 mb-2">Preview:</p>
                <div
                  className={`p-2.5 rounded-lg bg-gradient-to-r ${
                    config.color || "from-purple-500 to-indigo-600"
                  }`}
                >
                  <div className="flex items-center gap-2 text-white">
                    <span className="text-lg">{config.icon || "🔧"}</span>
                    <span className="font-semibold text-sm">
                      {config.name || "My Custom Server"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* MCP Server Setup Requirements */}
      <MCPServerSetupRequirements
        selectedServers={config.selectedServers || []}
      />

      {/* Deployment Configuration section - Hidden (remote server feature not released) */}
      {false && (
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-purple-400" />
              Deployment Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Deployment Configuration */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">
                Deployment Configuration
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="deployment-type" className="text-slate-300">
                    Deployment Type
                  </Label>
                  <Select
                    value={config.deploymentConfig?.type || "local"}
                    onValueChange={(value) =>
                      handleDeploymentConfigChange("type", value)
                    }
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-600">
                      <SelectItem value="local">
                        <div className="flex items-center gap-2">
                          <Server className="w-4 h-4" />
                          Local
                        </div>
                      </SelectItem>
                      <SelectItem value="remote">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          Remote
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="port" className="text-slate-300">
                    Server Port *
                  </Label>
                  <Input
                    id="port"
                    type="number"
                    placeholder="4000"
                    value={config.deploymentConfig?.port || ""}
                    onChange={(e) =>
                      handleDeploymentConfigChange(
                        "port",
                        parseInt(e.target.value)
                      )
                    }
                    className={`bg-slate-700 border-slate-600 text-white ${
                      errors.port ? "border-red-500" : ""
                    }`}
                  />
                  {errors.port && (
                    <p className="text-sm text-red-400">{errors.port}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bridge-port" className="text-slate-300">
                    Bridge Port *
                  </Label>
                  <Input
                    id="bridge-port"
                    type="number"
                    placeholder="4001"
                    value={config.deploymentConfig?.bridgePort || ""}
                    onChange={(e) =>
                      handleDeploymentConfigChange(
                        "bridgePort",
                        parseInt(e.target.value)
                      )
                    }
                    className={`bg-slate-700 border-slate-600 text-white ${
                      errors.bridgePort ? "border-red-500" : ""
                    }`}
                  />
                  {errors.bridgePort && (
                    <p className="text-sm text-red-400">{errors.bridgePort}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="health-endpoint" className="text-slate-300">
                    Health Endpoint
                  </Label>
                  <Input
                    id="health-endpoint"
                    placeholder="/health"
                    value={config.deploymentConfig?.healthEndpoint || "/health"}
                    onChange={(e) =>
                      handleDeploymentConfigChange(
                        "healthEndpoint",
                        e.target.value
                      )
                    }
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tools-endpoint" className="text-slate-300">
                    Tools Endpoint
                  </Label>
                  <Input
                    id="tools-endpoint"
                    placeholder="/tools"
                    value={config.deploymentConfig?.toolsEndpoint || "/tools"}
                    onChange={(e) =>
                      handleDeploymentConfigChange(
                        "toolsEndpoint",
                        e.target.value
                      )
                    }
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={onBack}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <Button
                onClick={validateAndProceed}
                className="flex items-center gap-2"
              >
                Next: Preview
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation buttons (always visible) */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex items-center gap-2 text-sm h-9"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </Button>
        <Button
          onClick={validateAndProceed}
          className="flex items-center gap-2 text-sm h-9"
        >
          Next: Preview
          <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}
