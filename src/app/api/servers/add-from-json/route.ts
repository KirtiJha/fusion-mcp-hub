import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getServersCollection } from "@/lib/db/mongodb";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    // Check if user is authenticated and is an admin
    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Admin access required" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { serverData } = body;

    if (!serverData) {
      return NextResponse.json(
        { success: false, error: "Server data is required" },
        { status: 400 }
      );
    }

    // Validate required fields
    const requiredFields = ['name', 'description', 'version', 'language', 'category'];
    const missingFields = requiredFields.filter(field => !serverData[field]);

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Missing required fields: ${missingFields.join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Validate tools array
    if (!Array.isArray(serverData.tools)) {
      return NextResponse.json(
        { success: false, error: "Tools must be an array" },
        { status: 400 }
      );
    }

    // Generate ID if not provided
    if (!serverData.id) {
      serverData.id = serverData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    // Get the servers collection
    const serversCollection = await getServersCollection();

    // Check if server with this ID already exists
    const existingServer = await serversCollection.findOne({ id: serverData.id });
    if (existingServer) {
      return NextResponse.json(
        {
          success: false,
          error: `A server with ID "${serverData.id}" already exists`,
        },
        { status: 409 }
      );
    }

    // Add timestamps
    const now = new Date();
    const serverDocument = {
      ...serverData,
      status: serverData.status || "approved",
      downloads: serverData.downloads || 0,
      rating: serverData.rating || 0,
      ratingCount: serverData.ratingCount || 0,
      featured: serverData.featured || false,
      createdAt: serverData.createdAt || now,
      updatedAt: now,
    };

    // Generate installation instructions from setupInstructions if not provided
    if (!serverDocument.installation && serverDocument.setupInstructions) {
      serverDocument.installation = serverDocument.setupInstructions
        .map(
          (step: { step: number; title: string; description: string; code: string }) =>
            `# Step ${step.step}: ${step.title}\n${step.description}\n\n${step.code}`
        )
        .join("\n\n");
    }

    // Generate examples from tools if not provided
    if (!serverDocument.examples && serverDocument.tools) {
      serverDocument.examples = serverDocument.tools
        .slice(0, 3)
        .map(
          (tool: { name: string; description: string; example: string }) =>
            `# ${tool.name}\n${tool.description}\n${tool.example}`
        )
        .join("\n\n");
    }

    // Insert the server document
    const result = await serversCollection.insertOne(serverDocument);

    if (!result.insertedId) {
      throw new Error("Failed to insert server document");
    }

    return NextResponse.json(
      {
        success: true,
        message: "Server added successfully",
        serverId: serverData.id,
        mongoId: result.insertedId.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add Server From JSON Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to add server from JSON",
      },
      { status: 500 }
    );
  }
}
