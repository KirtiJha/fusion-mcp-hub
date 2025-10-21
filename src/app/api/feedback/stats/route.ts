import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db/mongodb";
import { FeedbackModel } from "@/lib/models/feedback";
import { FeedbackStats } from "@/types/feedback";
import { Session } from "next-auth";

// Check if user is admin
async function isAdmin(session: Session | null): Promise<boolean> {
  if (!session?.user?.email) return false;
  return session.user.role === "admin" || session.user.email.includes("@ibm.com");
}

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user || !(await isAdmin(session))) {
      return NextResponse.json(
        { error: "Unauthorized - Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    // Get total count
    const total = await FeedbackModel.countDocuments();

    // Get counts by type
    const byTypeData = await FeedbackModel.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } },
    ]) as Array<{ _id: string; count: number }>;

    const byType: Record<string, number> = { bug: 0, feature: 0, suggestion: 0, other: 0 };
    byTypeData.forEach((item) => {
      byType[item._id] = item.count;
    });

    // Get counts by status
    const byStatusData = await FeedbackModel.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]) as Array<{ _id: string; count: number }>;

    const byStatus: Record<string, number> = { new: 0, "in-progress": 0, resolved: 0, closed: 0 };
    byStatusData.forEach((item) => {
      byStatus[item._id] = item.count;
    });

    // Get counts by priority
    const byPriorityData = await FeedbackModel.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } },
    ]) as Array<{ _id: string; count: number }>;

    const byPriority: Record<string, number> = { low: 0, medium: 0, high: 0, critical: 0 };
    byPriorityData.forEach((item) => {
      byPriority[item._id] = item.count;
    });

    // Get recent count (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentCount = await FeedbackModel.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // Calculate average resolution time
    const resolvedFeedback = await FeedbackModel.find({
      status: { $in: ["resolved", "closed"] },
      resolvedAt: { $exists: true },
    }).select("createdAt resolvedAt").toArray();

    let averageResolutionTime = 0;
    if (resolvedFeedback.length > 0) {
      const totalTime = resolvedFeedback.reduce((acc: number, fb) => {
        const created = new Date(fb.createdAt).getTime();
        const resolved = new Date(fb.resolvedAt).getTime();
        return acc + (resolved - created);
      }, 0);
      averageResolutionTime = totalTime / resolvedFeedback.length / (1000 * 60 * 60); // Convert to hours
    }

    // Get feedback trend (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const trendData = await FeedbackModel.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const stats: FeedbackStats = {
      total,
      byType,
      byStatus,
      byPriority,
      recentCount,
      averageResolutionTime: Math.round(averageResolutionTime * 10) / 10,
    };

    return NextResponse.json({
      stats,
      trend: trendData,
    });
  } catch (error) {
    console.error("Error fetching feedback stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
