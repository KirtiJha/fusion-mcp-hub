import { NextRequest, NextResponse } from "next/server";
import { serverService } from "@/services/server-service";

export async function POST(request: NextRequest) {
  try {
    const serverData = await request.json();

    // Basic validation
    const requiredFields = [
      "name",
      "description",
      "version",
      "language",
      "category",
    ];
    for (const field of requiredFields) {
      if (!serverData[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // For now, use anonymous submission - this will be updated when auth is added
    const submission = await serverService.submitServer(
      serverData,
      "anonymous", // Will be replaced with actual user ID
      "ui"
    );

    return NextResponse.json({
      success: true,
      data: submission,
      message:
        submission.validationResults.errors.length > 0
          ? "Server submitted with validation issues - please review"
          : "Server submitted for review successfully",
    });
  } catch (error) {
    console.error("Submission Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to submit server" },
      { status: 500 }
    );
  }
}
