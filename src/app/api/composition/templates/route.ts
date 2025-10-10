import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getWorkflowTemplatesCollection } from "@/lib/db/mongodb";
import { WorkflowTemplate } from "@/types/composition";

// GET - Fetch all workflow templates from MongoDB
export async function GET() {
  try {
    // Get all templates from MongoDB
    const collection = await getWorkflowTemplatesCollection();
    const templates = await collection
      .find({})
      .sort({ popularity: -1 })
      .toArray();

    const allTemplates = templates.map((template) => {
      const { _id, ...rest } = template;
      return {
        ...rest,
        id: _id.toString(),
        createdAt: template.createdAt,
        updatedAt: template.updatedAt,
      } as WorkflowTemplate;
    });

    return NextResponse.json({
      success: true,
      data: allTemplates,
      count: allTemplates.length,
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

// POST - Create a new community workflow template (requires authentication)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      category,
      servers,
      connections,
      icon,
      color,
      tags,
      complexity,
      estimatedTime,
      useCases,
    } = body;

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

    // Create template object (visible to all users, editable only by creator)
    const template = {
      name,
      description,
      category,
      servers,
      connections: connections || [],
      icon: icon || "📋",
      color: color || "from-blue-500 to-purple-600",
      tags: tags || [],
      complexity: complexity || "intermediate",
      estimatedTime: estimatedTime || "30 minutes",
      useCases: useCases || [],
      popularity: 0,
      isOfficial: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: session.user.email || session.user.id, // Use email for consistency with seed data
      createdByName: session.user.name || "Anonymous",
      createdByEmail: session.user.email || undefined,
    };

    // Save to database
    const collection = await getWorkflowTemplatesCollection();
    const result = await collection.insertOne(template);

    return NextResponse.json({
      success: true,
      data: {
        ...template,
        _id: result.insertedId.toString(),
        id: result.insertedId.toString(),
      },
      message:
        "Community template created successfully and is now visible to all users",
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
