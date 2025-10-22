import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { LLMConfig } from "@/types/llm";
import { LLMService } from "@/services/llmService";

/**
 * POST /api/llm-config/test
 * Test LLM connection without saving
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const config: LLMConfig = body.config;

    if (!config || !config.provider || config.provider === "none") {
      return NextResponse.json(
        { 
          success: false, 
          error: "Please select an LLM provider and provide required credentials" 
        },
        { status: 400 }
      );
    }

    // Validate required fields based on provider
    if (config.provider === "openai" && !config.apiKey) {
      return NextResponse.json(
        { success: false, error: "OpenAI API key is required" },
        { status: 400 }
      );
    }

    if (config.provider === "anthropic" && !config.apiKey) {
      return NextResponse.json(
        { success: false, error: "Anthropic API key is required" },
        { status: 400 }
      );
    }

    if (config.provider === "watsonx") {
      if (!config.apiKey) {
        return NextResponse.json(
          { success: false, error: "WatsonX API key is required" },
          { status: 400 }
        );
      }
      if (!config.projectId) {
        return NextResponse.json(
          { success: false, error: "WatsonX Project ID is required" },
          { status: 400 }
        );
      }
    }

    if (config.provider === "azure-openai") {
      if (!config.apiKey) {
        return NextResponse.json(
          { success: false, error: "Azure OpenAI API key is required" },
          { status: 400 }
        );
      }
      if (!config.endpoint) {
        return NextResponse.json(
          { success: false, error: "Azure endpoint is required" },
          { status: 400 }
        );
      }
      if (!config.deploymentName) {
        return NextResponse.json(
          { success: false, error: "Azure deployment name is required" },
          { status: 400 }
        );
      }
    }

    // Test the connection
    const result = await LLMService.testConnection(config);

    return NextResponse.json({
      success: result.success,
      message: result.message,
      latency: result.latency,
    });
  } catch (error) {
    console.error("Error testing LLM connection:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
