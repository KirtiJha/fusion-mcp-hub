import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { WorkspaceService } from "@/services/workspaceService";
import {
  InviteMemberRequest,
  UpdateMemberRoleRequest,
} from "@/types/workspace";

export const dynamic = 'force-dynamic';

/**
 * GET /api/workspaces/[id]/members
 * Get all members of a workspace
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

    const members = await WorkspaceService.getWorkspaceMembers(id, identifier);

    return NextResponse.json(members);
  } catch (error) {
    console.error("Error getting workspace members:", error);

    if (error instanceof Error && error.message?.includes("access")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to get workspace members" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/workspaces/[id]/members
 * Add a new member to the workspace directly (no email invitation)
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

    const body: InviteMemberRequest = await request.json();

    // Validate request
    if (!body.email || !body.email.trim()) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    if (!body.role) {
      return NextResponse.json({ error: "Role is required" }, { status: 400 });
    }

    // Add member directly to workspace
    const newMember = await WorkspaceService.addMemberDirectly(
      params.id,
      identifier,
      body
    );

    return NextResponse.json(newMember, { status: 201 });
  } catch (error) {
    console.error("Error adding member:", error);

    if (error instanceof Error) {
      if (error.message?.includes("permission")) {
        return NextResponse.json({ error: error.message }, { status: 403 });
      }
      if (error.message?.includes("already a member")) {
        return NextResponse.json({ error: error.message }, { status: 409 });
      }
      if (error.message?.includes("personal workspace")) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }

    return NextResponse.json(
      { error: "Failed to add member" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/workspaces/[id]/members
 * Update a member's role
 */
export async function PATCH(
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

    const body: UpdateMemberRoleRequest = await request.json();

    if (!body.memberId || !body.role) {
      return NextResponse.json(
        { error: "Member ID and role are required" },
        { status: 400 }
      );
    }

    const member = await WorkspaceService.updateMemberRole(
      params.id,
      body.memberId,
      body.role,
      identifier
    );

    if (!member) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    return NextResponse.json(member);
  } catch (error) {
    console.error("Error updating member role:", error);

    if (error instanceof Error && error.message?.includes("permission")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to update member role" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/workspaces/[id]/members/[memberId]
 * Remove a member from the workspace
 */
export async function DELETE(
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

    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get("memberId");

    if (!memberId) {
      return NextResponse.json(
        { error: "Member ID is required" },
        { status: 400 }
      );
    }

    const success = await WorkspaceService.removeMember(
      params.id,
      memberId,
      identifier
    );

    if (!success) {
      return NextResponse.json(
        { error: "Failed to remove member" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing member:", error);

    if (error instanceof Error && error.message?.includes("permission")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to remove member" },
      { status: 500 }
    );
  }
}
