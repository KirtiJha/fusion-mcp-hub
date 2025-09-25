import { NextRequest, NextResponse } from "next/server";
import { compositionService } from "@/services/compositionService";

export async function GET() {
  try {
    const templates = compositionService.getWorkflowTemplates();

    return NextResponse.json({
      success: true,
      data: templates,
      count: templates.length,
    });
  } catch (error) {
    console.error("Error fetching workflow templates:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch workflow templates",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, category, servers, connections } = body;

    if (!name || !description || !category || !servers) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Missing required fields: name, description, category, servers",
        },
        { status: 400 }
      );
    }

    const template = await compositionService.createCustomTemplate(
      name,
      description,
      category,
      servers,
      connections || []
    );

    return NextResponse.json({
      success: true,
      data: template,
      message: "Workflow template created successfully",
    });
  } catch (error) {
    console.error("Error creating workflow template:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create workflow template",
      },
      { status: 500 }
    );
  }
}
