import { NextRequest, NextResponse } from "next/server";
import { compositionService } from "@/services/compositionService";
import { auth } from "@/auth";
import { getProjectProfilesCollection } from "@/lib/db/mongodb";

export const dynamic = 'force-dynamic';

// GET - Fetch all project profiles for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    // Get optional workspace filter from query params
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get("workspaceId");

    const collection = await getProjectProfilesCollection();

    // Build filter
    const filter: Record<string, string> = { userEmail: session.user.email };
    if (workspaceId) {
      filter.workspaceId = workspaceId;
    }

    const profiles = await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    // Convert MongoDB _id to plain objects
    const plainProfiles = profiles.map((profile) => ({
      ...profile,
      _id: profile._id.toString(),
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    }));

    return NextResponse.json({
      success: true,
      data: plainProfiles,
    });
  } catch (error) {
    console.error("Error fetching project profiles:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch project profiles",
      },
      { status: 500 }
    );
  }
}

// POST - Create a new project profile
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, type, servers, workspaceId } = body;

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
      servers,
      session.user.id || "",
      session.user.name || undefined,
      session.user.email || undefined
    );

    // Save to database
    const collection = await getProjectProfilesCollection();
    await collection.insertOne({
      ...profile,
      workspaceId: workspaceId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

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
