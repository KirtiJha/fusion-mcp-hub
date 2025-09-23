import { Tool } from "@/data/mcpServers";
import { ChatWatsonx } from "@langchain/community/chat_models/ibm";
import { z } from "zod";

// Zod schemas for structured output (matching the API route)
const ToolParameterSchema = z.object({
  name: z.string().describe("Parameter name"),
  type: z
    .string()
    .describe("Parameter type (string, number, boolean, object, array)"),
  description: z
    .string()
    .describe("Clear description of what this parameter does"),
  required: z.boolean().describe("Whether this parameter is required"),
});

const ExtractedToolSchema = z.object({
  name: z.string().describe("Tool/function name exactly as documented"),
  description: z
    .string()
    .describe("Clear description of what this tool does and its purpose"),
  parameters: z
    .array(ToolParameterSchema)
    .describe("List of all parameters for this tool"),
  example: z
    .string()
    .optional()
    .describe("Usage example if provided in documentation"),
});

const ServerOverviewSchema = z.object({
  name: z.string().describe("Server name from documentation"),
  description: z
    .string()
    .describe("Comprehensive description of what this MCP server does"),
  category: z
    .string()
    .describe(
      "Category classification (e.g., Database, API, File Management, Development Tools, Data Integration, etc.)"
    ),
  features: z
    .array(z.string())
    .describe("Key features and capabilities of this server"),
  version: z
    .string()
    .optional()
    .describe("Version number if mentioned in documentation"),
});

const InstallationStepSchema = z.object({
  step: z.number().describe("Step number in installation sequence"),
  title: z.string().describe("Brief title for this installation step"),
  description: z
    .string()
    .describe("Detailed description of what to do in this step"),
  code: z
    .string()
    .optional()
    .describe("Code/command to execute for this step, if any"),
});

const LLMExtractionResultSchema = z.object({
  overview: ServerOverviewSchema.describe("Server overview information"),
  tools: z
    .array(ExtractedToolSchema)
    .describe("List of all tools/functions available in this MCP server"),
  installation: z
    .array(InstallationStepSchema)
    .describe("Step-by-step installation instructions"),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence score for extraction quality (0.0-1.0)"),
  reasoning: z
    .string()
    .describe("Brief explanation of extraction approach and any limitations"),
});

// Enhanced extraction response interface
interface EnhancedExtractionResponse {
  tools: Tool[];
  overview: {
    name: string;
    description: string;
    category: string;
    features: string[];
    version?: string;
  };
  installation: Array<{
    step: number;
    title: string;
    description: string;
    code?: string;
  }>;
  method: "llm" | "regex" | "default";
  confidence: number;
  reasoning: string;
}

export class LLMToolExtractionService {
  /**
   * Extract tools using enhanced LLM analysis with WatsonX
   */
  static async extractToolsWithLLM(
    readme: string,
    repositoryName: string,
    repositoryUrl: string
  ): Promise<EnhancedExtractionResponse> {
    try {
      // Initialize WatsonX model directly
      const model = new ChatWatsonx({
        model: process.env.WATSONX_MODEL_ID || "mistralai/mistral-medium-2505",
        watsonxAIAuthType: "iam",
        watsonxAIApikey: process.env.WATSONX_API_KEY || "",
        serviceUrl: "https://us-south.ml.cloud.ibm.com",
        projectId: process.env.WATSONX_PROJECT_ID || "",
        version: "2023-05-29",
        maxTokens: 16000,
        temperature: 0.1,
        topP: 0.9,
      });

      // Create structured model with schema
      const structuredModel = model.withStructuredOutput(
        LLMExtractionResultSchema
      );

      // Create extraction prompt
      const prompt = `You are an expert at analyzing MCP (Model Context Protocol) server documentation and extracting comprehensive information.

Repository: ${repositoryName}
URL: ${repositoryUrl}

Analyze the following README content and extract:
1. Server overview (name, description, category, features, version)
2. All available tools/functions with parameters
3. Installation instructions as structured steps
4. Provide a confidence score and reasoning

Guidelines:
- Look for sections like "Tools", "Available Tools", "Functions", "Commands", "API", "Features"
- Extract tool parameters with types and requirements
- Be accurate - only extract clearly documented information
- For categories, use: Database, API, File Management, Development Tools, Data Integration, Communication, Security, etc.
- Installation steps should be sequential and actionable

README Content:
${readme}`;

      // Get structured response from LLM
      const result = await structuredModel.invoke(prompt);

      // Convert extracted tools to the format expected by the Tool interface
      const convertedTools = this.convertExtractedTools(result.tools || []);

      return {
        tools: convertedTools,
        overview: result.overview || {
          name: repositoryName,
          description: "Could not extract description",
          category: "Unknown",
          features: [],
        },
        installation: result.installation || [],
        method: "llm",
        confidence: result.confidence || 0.0,
        reasoning: result.reasoning || "LLM extraction completed",
      };
    } catch (error) {
      console.error("LLM tool extraction failed:", error);

      // Return fallback structure
      return {
        tools: [],
        overview: {
          name: repositoryName,
          description: "Could not extract description",
          category: "Unknown",
          features: [],
        },
        installation: [],
        method: "llm",
        confidence: 0.0,
        reasoning: `LLM extraction failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      };
    }
  }

  /**
   * Convert extracted tools from LLM format to Tool interface format
   */
  private static convertExtractedTools(extractedTools: unknown[]): Tool[] {
    return extractedTools
      .filter(
        (tool) =>
          tool &&
          typeof tool === "object" &&
          (tool as Record<string, unknown>).name
      )
      .map((tool) => {
        const t = tool as Record<string, unknown>;
        return {
          name: String(t.name).trim(),
          description:
            String(t.description || "").trim() || "No description provided",
          parameters: this.convertParametersToStringArray(
            (t.parameters as unknown[]) || []
          ),
          example: t.example ? String(t.example) : undefined,
        };
      })
      .filter((tool) => tool.name.length > 0);
  }

  /**
   * Convert detailed parameters to simple string array format
   */
  private static convertParametersToStringArray(params: unknown[]): string[] {
    if (!Array.isArray(params)) return [];

    return params
      .filter(
        (param) =>
          param &&
          typeof param === "object" &&
          (param as Record<string, unknown>).name
      )
      .map((param) => {
        const p = param as Record<string, unknown>;
        const name = String(p.name).trim();
        const type = String(p.type || "string").trim();
        const required = Boolean(p.required);
        const description = String(p.description || "").trim();

        // Format as "name (type, required): description"
        const requiredText = required ? "required" : "optional";
        return description
          ? `${name} (${type}, ${requiredText}): ${description}`
          : `${name} (${type}, ${requiredText})`;
      })
      .filter((paramStr) => paramStr.length > 0);
  }

  /**
   * Enhanced tool extraction with fallback strategies
   */
  static async extractToolsEnhanced(
    readme: string,
    repositoryName: string,
    repositoryUrl: string
  ): Promise<EnhancedExtractionResponse> {
    // First, try LLM extraction
    const llmResult = await this.extractToolsWithLLM(
      readme,
      repositoryName,
      repositoryUrl
    );

    // If LLM confidence is good and we have tools, use LLM result
    if (llmResult.confidence > 0.5 && llmResult.tools.length > 0) {
      return llmResult;
    }

    // If LLM confidence is low, try regex-based extraction as fallback
    const regexTools = this.extractToolsWithRegex(readme);

    if (regexTools.length > 0) {
      return {
        tools: regexTools,
        overview: llmResult.overview, // Keep LLM overview even if tools extraction failed
        installation: llmResult.installation,
        method: "regex",
        confidence: 0.5,
        reasoning:
          "Fallback to regex-based extraction due to low LLM confidence",
      };
    }

    // Final fallback to default tools
    return {
      tools: this.generateDefaultTools(repositoryName),
      overview: llmResult.overview,
      installation: llmResult.installation,
      method: "default",
      confidence: 0.2,
      reasoning: "Generated default tools - no clear tool documentation found",
    };
  }

  /**
   * Regex-based fallback extraction (simplified version of existing logic)
   */
  private static extractToolsWithRegex(readme: string): Tool[] {
    const tools: Tool[] = [];

    // Look for common tool patterns
    const toolPatterns = [
      // Function definitions: function_name() - description
      /(?:^|\n)(?:[-*]|\d+\.)\s*`?([a-zA-Z_][a-zA-Z0-9_]*)\(\)`?\s*[-–—:]\s*(.+)$/gm,
      // API endpoints: GET /api/endpoint - description
      /(?:^|\n)(?:[-*]|\d+\.)\s*(?:GET|POST|PUT|DELETE)\s+([\/\w-]+)\s*[-–—:]\s*(.+)$/gm,
      // Tool listings: - tool_name: description
      /(?:^|\n)(?:[-*]|\d+\.)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*(.+)$/gm,
    ];

    for (const pattern of toolPatterns) {
      let match;
      while ((match = pattern.exec(readme)) !== null && tools.length < 20) {
        const name = match[1].trim();
        const description = match[2].trim();

        if (name.length > 2 && description.length > 10) {
          tools.push({
            name,
            description,
            parameters: [], // Regex extraction doesn't capture parameters well
          });
        }
      }
    }

    return tools;
  }

  /**
   * Generate default tools when no extraction method works
   */
  private static generateDefaultTools(repositoryName: string): Tool[] {
    const repoLower = repositoryName.toLowerCase();

    if (repoLower.includes("mcp")) {
      return [
        {
          name: "list_tools",
          description: "List all available tools in this MCP server",
          parameters: [],
        },
        {
          name: "get_tool_info",
          description: "Get detailed information about a specific tool",
          parameters: [
            "tool_name (string, required): Name of the tool to get information about",
          ],
        },
      ];
    }

    return [
      {
        name: "execute",
        description: `Execute ${repositoryName} functionality`,
        parameters: ["command (string, required): Command to execute"],
      },
    ];
  }
}
