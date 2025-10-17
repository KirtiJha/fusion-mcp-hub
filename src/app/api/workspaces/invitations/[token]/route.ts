import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { WorkspaceService } from "@/services/workspaceService";

/**
 * POST /api/workspaces/invitations/[token]
 * Accept a workspace invitation
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const session = await auth();

    if (!session?.user?.id || !session?.user?.name || !session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const member = await WorkspaceService.acceptInvitation(
      params.token,
      session.user.id,
      session.user.name,
      session.user.email
    );

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    console.error("Error accepting invitation:", error);

    if (error instanceof Error) {
      if (
        error.message?.includes("Invalid") ||
        error.message?.includes("expired")
      ) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      if (error.message?.includes("already a member")) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }
    }

    return NextResponse.json(
      { error: "Failed to accept invitation" },
      { status: 500 }
    );
  }
}
