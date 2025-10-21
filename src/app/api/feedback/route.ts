import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db/mongodb";
import { FeedbackModel } from "@/lib/models/feedback";

// POST - Submit new feedback
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await req.json();
    const { type, title, description, metadata } = body;

    // Validate required fields
    if (!type || !title || !description) {
      return NextResponse.json(
        { error: "Missing required fields: type, title, description" },
        { status: 400 }
      );
    }

    // Create feedback
    const feedback = await FeedbackModel.create({
      userId: session.user.id,
      userEmail: session.user.email || "unknown@example.com",
      userName: session.user.name || session.user.email || "Unknown User",
      type,
      title,
      description,
      status: "new",
      priority: "medium",
      metadata: metadata || {},
    });

    return NextResponse.json(
      { 
        success: true, 
        message: "Feedback submitted successfully",
        feedbackId: feedback._id 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error submitting feedback:", error);
    return NextResponse.json(
      { error: "Failed to submit feedback" },
      { status: 500 }
    );
  }
}

// GET - Get user's feedback (or all for admins)
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = parseInt(searchParams.get("skip") || "0");

    // For now, users can only see their own feedback
    // Admin access will be handled by a separate endpoint
    const feedback = await FeedbackModel.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .lean();

    const total = await FeedbackModel.countDocuments({ userId: session.user.id });

    return NextResponse.json({
      feedback,
      total,
      hasMore: total > skip + limit,
    });
  } catch (error) {
    console.error("Error fetching feedback:", error);
    return NextResponse.json(
      { error: "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}
