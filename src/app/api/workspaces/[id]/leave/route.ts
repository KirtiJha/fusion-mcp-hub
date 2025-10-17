import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { WorkspaceService } from "@/services/workspaceService";

/**
 * POST /api/workspaces/[id]/leave
 * Leave a workspace
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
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

    const success = await WorkspaceService.leaveWorkspace(
      params.id,
      identifier
    );

    if (!success) {
      return NextResponse.json(
        { error: "Failed to leave workspace" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error leaving workspace:", error);

    if (error instanceof Error && error.message?.includes("owner")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to leave workspace" },
      { status: 500 }
    );
  }
}
