/**
 * Unified LLM Service
 *
 * Provides a unified interface for multiple LLM providers used in Smart Composition
 */

import { ChatOpenAI, AzureChatOpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatWatsonx } from "@langchain/community/chat_models/ibm";
import { LLMConfig } from "@/types/llm";
import { BaseChatModel } from "@langchain/core/language_models/chat_models";

export class LLMService {
  /**
   * Create an LLM instance based on user configuration
   */
  static createLLM(config: LLMConfig): BaseChatModel | null {
    if (!config.enabled || config.provider === "none") {
      return null;
    }

    try {
      switch (config.provider) {
        case "openai":
          return this.createOpenAI(config);

        case "anthropic":
          return this.createAnthropic(config);

        case "watsonx":
          return this.createWatsonX(config);

        case "azure-openai":
          return this.createAzureOpenAI(config);

        default:
          console.warn(`Unsupported LLM provider: ${config.provider}`);
          return null;
      }
    } catch (error) {
      console.error(
        `Error creating LLM for provider ${config.provider}:`,
        error
      );
      return null;
    }
  }

  /**
   * Create OpenAI instance
   */
  private static createOpenAI(config: LLMConfig): ChatOpenAI {
    if (!config.apiKey) {
      throw new Error("OpenAI API key is required");
    }

    return new ChatOpenAI({
      openAIApiKey: config.apiKey,
      modelName: config.model || "gpt-4",
      temperature: 0.3,
      maxTokens: 2000,
      ...(config.organizationId && { organization: config.organizationId }),
    });
  }

  /**
   * Create Anthropic Claude instance
   */
  private static createAnthropic(config: LLMConfig): ChatAnthropic {
    if (!config.apiKey) {
      throw new Error("Anthropic API key is required");
    }

    return new ChatAnthropic({
      anthropicApiKey: config.apiKey,
      modelName: config.model || "claude-3-5-sonnet-20241022",
      temperature: 0.3,
      maxTokens: 2000,
    });
  }

  /**
   * Create IBM WatsonX instance
   */
  private static createWatsonX(config: LLMConfig): ChatWatsonx {
    if (!config.apiKey) {
      throw new Error("WatsonX API key is required");
    }
    if (!config.projectId) {
      throw new Error("WatsonX Project ID is required");
    }

    return new ChatWatsonx({
      model: config.model || "mistralai/mistral-medium-2505",
      watsonxAIAuthType: "iam",
      watsonxAIApikey: config.apiKey,
      serviceUrl: config.endpoint || "https://us-south.ml.cloud.ibm.com",
      version: "2024-05-31",
      projectId: config.projectId,
      maxTokens: 2000,
      temperature: 0.3,
    });
  }

  /**
   * Create Azure OpenAI instance
   */
  private static createAzureOpenAI(config: LLMConfig): AzureChatOpenAI {
    if (!config.apiKey) {
      throw new Error("Azure OpenAI API key is required");
    }
    if (!config.endpoint) {
      throw new Error("Azure endpoint is required");
    }
    if (!config.deploymentName) {
      throw new Error("Azure deployment name is required");
    }

    return new AzureChatOpenAI({
      azureOpenAIApiKey: config.apiKey,
      azureOpenAIApiDeploymentName: config.deploymentName,
      azureOpenAIApiVersion: "2024-02-15-preview",
      azureOpenAIEndpoint: config.endpoint,
      temperature: 0.3,
      maxTokens: 2000,
    });
  }

  /**
   * Test connection to LLM provider
   */
  static async testConnection(config: LLMConfig): Promise<{
    success: boolean;
    message: string;
    latency?: number;
  }> {
    const startTime = Date.now();

    try {
      const llm = this.createLLM(config);

      if (!llm) {
        return {
          success: false,
          message: "LLM provider is disabled or not configured",
        };
      }

      // Test with a simple prompt
      const response = await llm.invoke("Hello, respond with 'OK'");
      const latency = Date.now() - startTime;

      return {
        success: true,
        message: `Connection successful! Response: ${response.content}`,
        latency,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to connect to LLM provider";
      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  /**
   * Get default configuration from environment variables
   */
  static getDefaultConfig(): LLMConfig {
    // Default to WatsonX if configured in environment
    if (process.env.WATSONX_API_KEY && process.env.WATSONX_PROJECT_ID) {
      return {
        provider: "watsonx",
        enabled: true,
        model: process.env.WATSONX_MODEL_ID || "mistralai/mistral-medium-2505",
        endpoint:
          process.env.WATSONX_URL || "https://us-south.ml.cloud.ibm.com",
        apiKey: process.env.WATSONX_API_KEY,
        projectId: process.env.WATSONX_PROJECT_ID,
      };
    }

    // Return disabled config if no default is available
    return {
      provider: "none",
      enabled: false,
      model: "",
    };
  }
}
