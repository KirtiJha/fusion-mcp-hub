import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { WorkspaceService } from "@/services/workspaceService";
import { CreateCommentRequest } from "@/types/workspace";

export const dynamic = 'force-dynamic';

/**
 * GET /api/workspaces/[id]/comments
 * Get workspace comments
 */
export async function GET(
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
    const profileId = searchParams.get("profileId") || undefined;
    const serverId = searchParams.get("serverId") || undefined;
    const parentCommentId = searchParams.get("parentCommentId") || undefined;

    const comments = await WorkspaceService.getComments(params.id, identifier, {
      profileId,
      serverId,
      parentCommentId,
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error("Error getting comments:", error);

    if (error instanceof Error && error.message?.includes("access")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to get comments" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/workspaces/[id]/comments
 * Add a comment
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

    const body: CreateCommentRequest = await request.json();

    if (!body.content || body.content.trim().length === 0) {
      return NextResponse.json(
        { error: "Comment content is required" },
        { status: 400 }
      );
    }

    const comment = await WorkspaceService.addComment(
      params.id,
      identifier,
      body.content,
      {
        profileId: body.profileId,
        serverId: body.serverId,
        parentCommentId: body.parentCommentId,
        mentions: body.mentions,
      }
    );

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("Error adding comment:", error);

    if (error instanceof Error && error.message?.includes("permission")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to add comment" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/workspaces/[id]/comments/[commentId]
 * Resolve a comment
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

    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get("commentId");

    if (!commentId) {
      return NextResponse.json(
        { error: "Comment ID is required" },
        { status: 400 }
      );
    }

    const success = await WorkspaceService.resolveComment(
      params.id,
      commentId,
      identifier
    );

    if (!success) {
      return NextResponse.json(
        { error: "Failed to resolve comment" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error resolving comment:", error);

    if (error instanceof Error && error.message?.includes("permission")) {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }

    return NextResponse.json(
      { error: "Failed to resolve comment" },
      { status: 500 }
    );
  }
}
