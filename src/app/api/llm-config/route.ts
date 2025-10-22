import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db/mongodb";
import { encrypt, decrypt, isEncrypted } from "@/lib/encryption";
import { LLMConfig } from "@/types/llm";
import { LLMService } from "@/services/llmService";

/**
 * GET /api/llm-config
 * Get user's LLM configuration
 */
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const db = await getDatabase();
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({
      email: session.user.email,
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Get LLM config or use default
    let llmConfig: LLMConfig = user.llmConfig || LLMService.getDefaultConfig();

    // Decrypt API key if it exists and is encrypted
    if (llmConfig.apiKey && isEncrypted(llmConfig.apiKey)) {
      try {
        llmConfig = {
          ...llmConfig,
          apiKey: decrypt(llmConfig.apiKey),
        };
      } catch (error) {
        console.error("Failed to decrypt API key:", error);
        // Return config without decrypted key
        llmConfig = {
          ...llmConfig,
          apiKey: undefined,
        };
      }
    }

    return NextResponse.json({
      success: true,
      data: llmConfig,
    });
  } catch (error) {
    console.error("Error fetching LLM config:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/llm-config
 * Save user's LLM configuration
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const config: LLMConfig = body.config;

    if (!config || !config.provider) {
      return NextResponse.json(
        { success: false, error: "Invalid LLM configuration" },
        { status: 400 }
      );
    }

    // Encrypt API key before storing
    const configToStore: LLMConfig = {
      ...config,
      apiKey: config.apiKey ? encrypt(config.apiKey) : undefined,
    };

    const db = await getDatabase();
    const usersCollection = db.collection("users");

    // Update user's LLM config
    await usersCollection.updateOne(
      { email: session.user.email },
      {
        $set: {
          llmConfig: configToStore,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: "LLM configuration saved successfully",
    });
  } catch (error) {
    console.error("Error saving LLM config:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
