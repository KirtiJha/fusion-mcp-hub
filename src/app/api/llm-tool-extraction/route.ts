import { NextRequest, NextResponse } from "next/server";
import { ChatWatsonx } from "@langchain/community/chat_models/ibm";
import { z } from "zod";

// Zod schemas for structured output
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
    .describe("List of key features and capabilities"),
  version: z.string().optional().describe("Version number if mentioned"),
});

const InstallationStepSchema = z.object({
  step: z.number().describe("Step number in sequence"),
  title: z.string().describe("Title or heading for this step"),
  description: z
    .string()
    .describe("Detailed description of what to do in this step"),
  code: z.string().optional().describe("Code snippet or command if provided"),
});

const LLMExtractionResultSchema = z.object({
  overview: ServerOverviewSchema.describe("Server overview and metadata"),
  tools: z
    .array(ExtractedToolSchema)
    .describe("List of all tools/functions found"),
  installation: z
    .array(InstallationStepSchema)
    .describe("Installation and setup steps"),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence score for extraction quality (0.0-1.0)"),
  reasoning: z
    .string()
    .describe("Brief explanation of extraction process and findings"),
});

interface LLMRequest {
  readme: string;
  repositoryName: string;
  repositoryUrl: string;
  maxTokens?: number;
  temperature?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: LLMRequest = await request.json();
    const {
      readme,
      repositoryName,
      repositoryUrl,
      maxTokens = 6000,
      temperature = 0.1,
    } = body;

    if (!readme) {
      return NextResponse.json(
        { error: "README content is required" },
        { status: 400 }
      );
    }

    // Check WatsonX configuration
    if (!process.env.WATSONX_API_KEY || !process.env.WATSONX_PROJECT_ID) {
      return NextResponse.json(
        { error: "WatsonX API configuration missing" },
        { status: 500 }
      );
    }

    // Initialize ChatWatsonx model
    const watsonxModel = new ChatWatsonx({
      model:
        process.env.WATSONX_MODEL_ID || "meta-llama/llama-3-3-70b-instruct",
      watsonxAIAuthType: "iam",
      watsonxAIApikey: process.env.WATSONX_API_KEY,
      serviceUrl:
        process.env.WATSONX_SERVICE_URL || "https://us-south.ml.cloud.ibm.com",
      projectId: process.env.WATSONX_PROJECT_ID,
      version: "2023-05-29",
      maxTokens: maxTokens,
      temperature: temperature,
      topP: 0.9,
    });

    // Create structured output model
    const structuredModel = watsonxModel.withStructuredOutput(
      LLMExtractionResultSchema
    );

    // Generate the extraction prompt
    const prompt = createExtractionPrompt(
      readme,
      repositoryName,
      repositoryUrl
    );

    // Execute structured extraction
    const result = await structuredModel.invoke(prompt);

    return NextResponse.json({
      success: true,
      method: "langchain_watsonx",
      overview: result.overview,
      tools: result.tools,
      installation: result.installation,
      confidence: result.confidence,
      reasoning: result.reasoning,
    });
  } catch (error) {
    console.error("LLM tool extraction API error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to extract tools with LLM",
        fallback: true,
      },
      { status: 500 }
    );
  }
}

function createExtractionPrompt(
  readme: string,
  repositoryName: string,
  repositoryUrl: string
): string {
  return `You are an expert at analyzing MCP (Model Context Protocol) server documentation and extracting comprehensive information.

Repository: ${repositoryName}
URL: ${repositoryUrl}

CRITICAL INSTRUCTIONS:
1. **Tool Analysis**: Identify ALL tools/functions documented. Do not limit to just a few. Include every tool you can find.
2. **Parameter Details**: For each tool, extract ALL parameters with exact names, types, descriptions, and required status.
3. **Installation Steps**: Extract complete setup and installation instructions in sequential order.
4. **Server Overview**: Identify the server's purpose, category, and key features.

ANALYSIS REQUIREMENTS:

1. **Server Overview**:
   - Extract the actual server name from documentation
   - Provide comprehensive description of server functionality
   - Categorize appropriately (Database, API, File Management, Development Tools, Data Integration, Cloud Storage, etc.)
   - List all key features and capabilities mentioned
   - Find version information if available

2. **Tools/Functions Analysis**:
   - Look for sections: "Tools", "Available Tools", "Functions", "Commands", "API", "Features", "Methods"
   - Extract tool names exactly as documented
   - Get detailed descriptions of what each tool does
   - For each parameter: name, type (string/number/boolean/object/array), description, required status
   - Include usage examples if provided
   - Pay attention to JSON schemas, TypeScript interfaces, or structured documentation

3. **Installation Instructions**:
   - Find setup, installation, configuration sections
   - Extract sequential steps with clear titles
   - Include code snippets, commands, or configuration examples
   - Look for prerequisites, dependencies, environment setup

4. **Quality Assessment**:
   - High confidence (0.8-1.0): Clear documentation with detailed tool descriptions
   - Medium confidence (0.5-0.7): Some tools found but limited parameter details
   - Low confidence (0.2-0.4): Basic information only
   - Very low confidence (0.0-0.1): Minimal or unclear documentation

DOCUMENTATION TO ANALYZE:

${readme}

Focus on extracting factual information from the documentation. Be thorough and precise. If information is unclear or missing, indicate lower confidence scores.`;
}
