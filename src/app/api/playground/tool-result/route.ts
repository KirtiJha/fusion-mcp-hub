/**
 * API endpoint for browser to POST tool execution results back to server
 * This allows the agent to wait for browser-side tool execution to complete
 */

import { NextRequest, NextResponse } from "next/server";
import { browserToolResults } from "@/lib/playground/browser-tool-results";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { requestId, result, error } = body;

    if (!requestId) {
      return NextResponse.json(
        { error: "Missing requestId" },
        { status: 400 }
      );
    }

    console.log(`[ToolResult API] Received result for ${requestId}`);

    // Store the result
    browserToolResults.storeResult(requestId, result, error);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[ToolResult API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
