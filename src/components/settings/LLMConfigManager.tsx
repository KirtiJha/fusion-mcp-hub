"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Sparkles, 
  Zap, 
  Cpu, 
  Cloud, 
  XCircle,
  Check,
  AlertCircle,
  ExternalLink,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { LLMConfig, LLMProvider, LLM_PROVIDERS } from "@/types/llm";
import { toast } from "sonner";

const providerIcons = {
  openai: Sparkles,
  anthropic: Zap,
  watsonx: Cpu,
  "azure-openai": Cloud,
  none: XCircle,
};

export function LLMConfigManager() {
  const [config, setConfig] = useState<LLMConfig>({
    provider: "watsonx",
    enabled: true,
    model: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; latency?: number } | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);

  const currentProvider = LLM_PROVIDERS[config.provider];

  // Load current configuration
  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch("/api/llm-config");
      const data = await response.json();
      
      if (data.success && data.data) {
        setConfig(data.data);
      }
    } catch (error) {
      console.error("Error fetching LLM config:", error);
      toast.error("Failed to load LLM configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleProviderChange = (provider: LLMProvider) => {
    const newProvider = LLM_PROVIDERS[provider];
    setConfig({
      provider,
      enabled: provider !== "none",
      model: newProvider.defaultModel,
      apiKey: "",
      endpoint: newProvider.requiresEndpoint ? (newProvider.endpointPlaceholder || "") : undefined,
      organizationId: undefined,
      projectId: undefined,
      deploymentName: undefined,
    });
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    if (config.provider === "none") {
      toast.error("Please select an LLM provider first");
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      const response = await fetch("/api/llm-config/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      });

      const data = await response.json();
      setTestResult(data);

      if (data.success) {
        toast.success(`Connection successful! (${data.latency}ms)`);
      } else {
        toast.error(data.message || "Connection failed");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to test connection";
      setTestResult({ success: false, message });
      toast.error(message);
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (config.provider !== "none" && !config.apiKey) {
      toast.error("API key is required");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/llm-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("LLM configuration saved successfully");
        await fetchConfig();
      } else {
        toast.error(data.error || "Failed to save configuration");
      }
    } catch (error) {
      console.error("Error saving LLM config:", error);
      toast.error("Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Provider Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-500" />
            AI Provider Configuration
          </CardTitle>
          <CardDescription>
            Configure your preferred LLM provider for Smart Composition features.
            Your API keys are encrypted and stored securely.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Provider Selector */}
          <div className="space-y-2">
            <Label>AI Provider</Label>
            <Select
              value={config.provider}
              onValueChange={(value) => handleProviderChange(value as LLMProvider)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(LLM_PROVIDERS) as LLMProvider[]).map((providerId) => {
                  const provider = LLM_PROVIDERS[providerId];
                  const Icon = providerIcons[providerId];
                  return (
                    <SelectItem key={providerId} value={providerId}>
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{provider.name}</span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <p className="text-sm text-slate-400">{currentProvider.description}</p>
          </div>

          {/* Enable/Disable Toggle */}
          {config.provider !== "none" && (
            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
              <div className="space-y-0.5">
                <Label>Enable AI Features</Label>
                <p className="text-sm text-slate-400">
                  Use AI for Smart Composition and workflow analysis
                </p>
              </div>
              <Switch
                checked={config.enabled}
                onCheckedChange={(checked) => setConfig({ ...config, enabled: checked })}
              />
            </div>
          )}

          {/* Configuration Fields */}
          {config.provider !== "none" && config.enabled && (
            <>
              {/* Model Selection */}
              <div className="space-y-2">
                <Label>Model</Label>
                <Select
                  value={config.model}
                  onValueChange={(value) => setConfig({ ...config, model: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {currentProvider.models.map((model) => (
                      <SelectItem key={model.value} value={model.value}>
                        <div className="flex flex-col">
                          <span>{model.label}</span>
                          {model.description && (
                            <span className="text-xs text-slate-400">{model.description}</span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* API Key */}
              <div className="space-y-2">
                <Label>{currentProvider.fields.apiKey.label}</Label>
                <div className="relative">
                  <Input
                    type={showApiKey ? "text" : "password"}
                    value={config.apiKey || ""}
                    onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                    placeholder={currentProvider.fields.apiKey.placeholder}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Endpoint (if required) */}
              {currentProvider.requiresEndpoint && (
                <div className="space-y-2">
                  <Label>{currentProvider.endpointLabel}</Label>
                  <Input
                    type="url"
                    value={config.endpoint || ""}
                    onChange={(e) => setConfig({ ...config, endpoint: e.target.value })}
                    placeholder={currentProvider.endpointPlaceholder}
                  />
                </div>
              )}

              {/* Provider-specific fields */}
              {currentProvider.fields.organizationId && (
                <div className="space-y-2">
                  <Label>{currentProvider.fields.organizationId.label}</Label>
                  <Input
                    type="text"
                    value={config.organizationId || ""}
                    onChange={(e) => setConfig({ ...config, organizationId: e.target.value })}
                    placeholder={currentProvider.fields.organizationId.placeholder}
                  />
                </div>
              )}

              {currentProvider.fields.projectId && (
                <div className="space-y-2">
                  <Label>{currentProvider.fields.projectId.label}</Label>
                  <Input
                    type="text"
                    value={config.projectId || ""}
                    onChange={(e) => setConfig({ ...config, projectId: e.target.value })}
                    placeholder={currentProvider.fields.projectId.placeholder}
                  />
                </div>
              )}

              {currentProvider.fields.deploymentName && (
                <div className="space-y-2">
                  <Label>{currentProvider.fields.deploymentName.label}</Label>
                  <Input
                    type="text"
                    value={config.deploymentName || ""}
                    onChange={(e) => setConfig({ ...config, deploymentName: e.target.value })}
                    placeholder={currentProvider.fields.deploymentName.placeholder}
                  />
                </div>
              )}

              {/* Test Result */}
              {testResult && (
                <Alert variant={testResult.success ? "default" : "destructive"}>
                  {testResult.success ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <AlertCircle className="h-4 w-4" />
                  )}
                  <AlertDescription>
                    {testResult.message}
                    {testResult.latency && ` (${testResult.latency}ms)`}
                  </AlertDescription>
                </Alert>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  onClick={handleTestConnection}
                  disabled={testing || !config.apiKey}
                  variant="outline"
                  className="flex-1"
                >
                  {testing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Test Connection
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving || !config.apiKey}
                  className="flex-1"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Configuration"
                  )}
                </Button>
              </div>

              {/* Documentation Link */}
              {currentProvider.docsUrl && (
                <a
                  href={currentProvider.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
                >
                  <ExternalLink className="w-4 h-4" />
                  View {currentProvider.name} Documentation
                </a>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card className="bg-blue-500/10 border-blue-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-400">
            <AlertCircle className="w-5 h-5" />
            About AI-Powered Features
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-slate-300 space-y-2">
          <p>
            AI-powered features use your configured LLM provider to analyze workflows,
            recommend optimal tool combinations, and generate intelligent compositions.
          </p>
          <p>
            Your API keys are encrypted using AES-256-GCM encryption before being stored.
            They are never logged or transmitted to third parties.
          </p>
          <p className="text-slate-400">
            If no provider is configured, the system will fall back to pattern matching
            for basic workflow analysis.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
