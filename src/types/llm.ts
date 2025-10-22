/**
 * LLM Provider Types and Schemas
 * 
 * Defines types for configurable LLM providers used in Smart Composition
 */

export type LLMProvider = "openai" | "anthropic" | "watsonx" | "azure-openai" | "none";

export interface LLMConfig {
  provider: LLMProvider;
  apiKey?: string;
  model: string;
  endpoint?: string;
  enabled: boolean;
  organizationId?: string; // For OpenAI organization
  projectId?: string; // For WatsonX
  deploymentName?: string; // For Azure OpenAI
}

export interface LLMProviderInfo {
  id: LLMProvider;
  name: string;
  description: string;
  icon: string; // Lucide icon name
  defaultModel: string;
  models: { value: string; label: string; description?: string }[];
  requiresEndpoint: boolean;
  endpointLabel?: string;
  endpointPlaceholder?: string;
  docsUrl: string;
  fields: {
    apiKey: { label: string; placeholder: string; required: boolean };
    organizationId?: { label: string; placeholder: string; required: boolean };
    projectId?: { label: string; placeholder: string; required: boolean };
    deploymentName?: { label: string; placeholder: string; required: boolean };
  };
}

export const LLM_PROVIDERS: Record<LLMProvider, LLMProviderInfo> = {
  openai: {
    id: "openai",
    name: "OpenAI",
    description: "GPT-4 and GPT-3.5 models with excellent reasoning capabilities",
    icon: "Sparkles",
    defaultModel: "gpt-4",
    models: [
      { value: "gpt-4", label: "GPT-4", description: "Most capable model, best for complex workflows" },
      { value: "gpt-4-turbo", label: "GPT-4 Turbo", description: "Faster and more affordable GPT-4" },
      { value: "gpt-3.5-turbo", label: "GPT-3.5 Turbo", description: "Fast and cost-effective" },
    ],
    requiresEndpoint: false,
    docsUrl: "https://platform.openai.com/docs/api-reference",
    fields: {
      apiKey: {
        label: "API Key",
        placeholder: "sk-...",
        required: true,
      },
      organizationId: {
        label: "Organization ID (Optional)",
        placeholder: "org-...",
        required: false,
      },
    },
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    description: "Claude models with strong reasoning and instruction following",
    icon: "Zap",
    defaultModel: "claude-3-5-sonnet-20241022",
    models: [
      { value: "claude-3-5-sonnet-20241022", label: "Claude 3.5 Sonnet", description: "Latest and most capable" },
      { value: "claude-3-opus-20240229", label: "Claude 3 Opus", description: "Most powerful for complex tasks" },
      { value: "claude-3-sonnet-20240229", label: "Claude 3 Sonnet", description: "Balanced performance and speed" },
      { value: "claude-3-haiku-20240307", label: "Claude 3 Haiku", description: "Fastest and most compact" },
    ],
    requiresEndpoint: false,
    docsUrl: "https://docs.anthropic.com/claude/reference/getting-started-with-the-api",
    fields: {
      apiKey: {
        label: "API Key",
        placeholder: "sk-ant-...",
        required: true,
      },
    },
  },
  watsonx: {
    id: "watsonx",
    name: "IBM WatsonX",
    description: "Enterprise-grade AI with IBM models including Mistral and Llama",
    icon: "Cpu",
    defaultModel: "mistralai/mistral-medium-2505",
    models: [
      { value: "mistralai/mistral-medium-2505", label: "Mistral Medium", description: "Balanced performance" },
      { value: "mistralai/mistral-large-2407", label: "Mistral Large", description: "Most capable Mistral model" },
      { value: "meta-llama/llama-3-70b-instruct", label: "Llama 3 70B", description: "Open source, high quality" },
      { value: "meta-llama/llama-3-8b-instruct", label: "Llama 3 8B", description: "Fast and efficient" },
    ],
    requiresEndpoint: true,
    endpointLabel: "Service URL",
    endpointPlaceholder: "https://us-south.ml.cloud.ibm.com",
    docsUrl: "https://cloud.ibm.com/docs/watsonx-ai",
    fields: {
      apiKey: {
        label: "API Key",
        placeholder: "Your IBM Cloud IAM API key",
        required: true,
      },
      projectId: {
        label: "Project ID",
        placeholder: "Your WatsonX project ID",
        required: true,
      },
    },
  },
  "azure-openai": {
    id: "azure-openai",
    name: "Azure OpenAI",
    description: "OpenAI models deployed on Microsoft Azure",
    icon: "Cloud",
    defaultModel: "gpt-4",
    models: [
      { value: "gpt-4", label: "GPT-4", description: "Azure-hosted GPT-4" },
      { value: "gpt-4-turbo", label: "GPT-4 Turbo", description: "Azure-hosted GPT-4 Turbo" },
      { value: "gpt-35-turbo", label: "GPT-3.5 Turbo", description: "Azure-hosted GPT-3.5" },
    ],
    requiresEndpoint: true,
    endpointLabel: "Azure Endpoint",
    endpointPlaceholder: "https://your-resource.openai.azure.com",
    docsUrl: "https://learn.microsoft.com/en-us/azure/ai-services/openai/",
    fields: {
      apiKey: {
        label: "API Key",
        placeholder: "Your Azure OpenAI API key",
        required: true,
      },
      deploymentName: {
        label: "Deployment Name",
        placeholder: "Your deployment name",
        required: true,
      },
    },
  },
  none: {
    id: "none",
    name: "No AI Provider",
    description: "Disable AI-powered features and use pattern matching only",
    icon: "XCircle",
    defaultModel: "",
    models: [],
    requiresEndpoint: false,
    docsUrl: "",
    fields: {
      apiKey: {
        label: "",
        placeholder: "",
        required: false,
      },
    },
  },
};

export const DEFAULT_LLM_CONFIG: LLMConfig = {
  provider: "watsonx",
  enabled: true,
  model: "mistralai/mistral-medium-2505",
  endpoint: "https://us-south.ml.cloud.ibm.com",
  apiKey: process.env.WATSONX_API_KEY,
  projectId: process.env.WATSONX_PROJECT_ID,
};
