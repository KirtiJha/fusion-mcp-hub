import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { WorkspaceService } from "@/services/workspaceService";

export const dynamic = 'force-dynamic';

/**
 * GET /api/workspaces/[id]/activity
 * Get workspace activity feed
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const identifier = session.user.email || session.user.id || "";
    if (!identifier) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "50");

    const activities = await WorkspaceService.getWorkspaceActivity(
      id,
      identifier,
      limit
    );

    return NextResponse.json(activities);
  } catch (error) {
    console.error("Error getting workspace activity:", error);

    if (error instanceof Error && error.message?.includes("permission")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to get workspace activity" },
      { status: 500 }
    );
  }
}
