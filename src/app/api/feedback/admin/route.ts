import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db/mongodb";
import { FeedbackModel } from "@/lib/models/feedback";
import { Session } from "next-auth";

/**
 * Sanitize user input for safe use in MongoDB regex queries
 * Escapes special regex characters to prevent ReDoS attacks
 */
function sanitizeRegexInput(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Check if user is admin
async function isAdmin(session: Session | null): Promise<boolean> {
  if (!session?.user?.email) return false;
  return session.user.role === "admin" || session.user.email.includes("@ibm.com");
}

// GET - Get all feedback with filters (admin only)
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || !(await isAdmin(session))) {
      return NextResponse.json(
        { error: "Unauthorized - Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = parseInt(searchParams.get("skip") || "0");
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const priority = searchParams.get("priority");
    const search = searchParams.get("search");

    // Build query
    const query: Record<string, unknown> = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (priority) query.priority = priority;
    if (search) {
      const sanitizedSearch = sanitizeRegexInput(search);
      query.$or = [
        { title: { $regex: sanitizedSearch, $options: "i" } },
        { description: { $regex: sanitizedSearch, $options: "i" } },
        { userEmail: { $regex: sanitizedSearch, $options: "i" } },
      ];
    }

    const feedback = await FeedbackModel.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await FeedbackModel.countDocuments(query);

    return NextResponse.json({
      feedback,
      total,
      hasMore: total > skip + limit,
    });
  } catch (error) {
    console.error("Error fetching admin feedback:", error);
    return NextResponse.json(
      { error: "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}

// PATCH - Update feedback status/priority/notes (admin only)
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || !(await isAdmin(session))) {
      return NextResponse.json(
        { error: "Unauthorized - Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const body = await req.json();
    const { feedbackId, status, priority, adminNotes } = body;

    if (!feedbackId) {
      return NextResponse.json(
        { error: "Feedback ID is required" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;

    // If marking as resolved, set resolvedAt and resolvedBy
    if (status === "resolved" || status === "closed") {
      updateData.resolvedAt = new Date();
      updateData.resolvedBy = session.user.email;
    }

    const feedback = await FeedbackModel.findByIdAndUpdate(
      feedbackId,
      updateData,
      { new: true }
    );

    if (!feedback) {
      return NextResponse.json(
        { error: "Feedback not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      feedback,
    });
  } catch (error) {
    console.error("Error updating feedback:", error);
    return NextResponse.json(
      { error: "Failed to update feedback" },
      { status: 500 }
    );
  }
}
