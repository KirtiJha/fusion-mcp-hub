import { NextRequest, NextResponse } from "next/server";
import { compositionService } from "@/services/compositionService";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, type, servers } = body;

    if (!name || !description || !type || !servers) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: name, description, type, servers",
        },
        { status: 400 }
      );
    }

    const profile = await compositionService.createProjectProfile(
      name,
      description,
      type,
      servers
    );

    return NextResponse.json({
      success: true,
      data: profile,
      message: "Project profile created successfully",
    });
  } catch (error) {
    console.error("Error creating project profile:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create project profile",
      },
      { status: 500 }
    );
  }
}
