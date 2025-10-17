import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { WorkspaceService } from "@/services/workspaceService";
import { CreateWorkspaceRequest } from "@/types/workspace";

/**
 * GET /api/workspaces
 * List all workspaces for the authenticated user
 */
export async function GET() {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Use email as the primary identifier for workspace lookups
    // This ensures compatibility with OAuth providers and credentials auth
    const identifier = session.user.email || session.user.id || "";

    if (!identifier) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workspaces = await WorkspaceService.listUserWorkspaces(identifier, {
      isEmail: !!session.user.email,
    });

    return NextResponse.json(workspaces);
  } catch (error) {
    console.error("Error listing workspaces:", error);
    return NextResponse.json(
      { error: "Failed to list workspaces" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/workspaces
 * Create a new workspace
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || !session?.user?.name || !session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: CreateWorkspaceRequest = await request.json();

    // Validate request
    if (!body.name || body.name.trim().length === 0) {
      return NextResponse.json(
        { error: "Workspace name is required" },
        { status: 400 }
      );
    }

    if (!body.description || body.description.trim().length === 0) {
      return NextResponse.json(
        { error: "Workspace description is required" },
        { status: 400 }
      );
    }

    const workspace = await WorkspaceService.createWorkspace(
      body,
      session.user.id,
      session.user.name,
      session.user.email
    );

    return NextResponse.json(workspace, { status: 201 });
  } catch (error) {
    console.error("Error creating workspace:", error);
    return NextResponse.json(
      { error: "Failed to create workspace" },
      { status: 500 }
    );
  }
}
