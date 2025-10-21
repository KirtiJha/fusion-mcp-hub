import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { WorkspaceService } from "@/services/workspaceService";
import { CreateWorkspaceRequest } from "@/types/workspace";
import { verifyApiToken } from "@/lib/auth/token-utils";

// Enable caching for GET requests
export const revalidate = 60; // Revalidate every minute (workspaces change less frequently)

/**
 * GET /api/workspaces
 * List all workspaces for the authenticated user
 * Supports both session auth and API token auth
 */
export async function GET(request: NextRequest) {
  try {
    // Try API token authentication first (for CLI)
    const tokenVerification = await verifyApiToken(request);

    if (tokenVerification.valid) {
      const identifier =
        tokenVerification.userEmail || tokenVerification.userId || "";

      const workspaces = await WorkspaceService.listUserWorkspaces(identifier, {
        isEmail: !!tokenVerification.userEmail,
      });

      return NextResponse.json(
        {
          success: true,
          data: workspaces,
        },
        {
          headers: {
            'Cache-Control': 'private, s-maxage=60, stale-while-revalidate=120',
          },
        }
      );
    }

    // Fall back to session authentication (for web UI)
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Use email as the primary identifier for workspace lookups
    // This ensures compatibility with OAuth providers and credentials auth
    const identifier = session.user.email || session.user.id || "";

    if (!identifier) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const workspaces = await WorkspaceService.listUserWorkspaces(identifier, {
      isEmail: !!session.user.email,
    });

    return NextResponse.json(workspaces, {
      headers: {
        'Cache-Control': 'private, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (error) {
    console.error("Error listing workspaces:", error);
    return NextResponse.json(
      { success: false, error: "Failed to list workspaces" },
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
