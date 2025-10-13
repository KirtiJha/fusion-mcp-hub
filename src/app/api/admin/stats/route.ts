import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db/mongodb";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.email || session.user.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Admin access required" },
        { status: 403 }
      );
    }

    const db = await getDatabase();

    // Get all stats in parallel
    const [
      totalUsers,
      totalServers,
      totalCustomServers,
      totalProfiles,
      recentUsers,
      activeUsers,
      serversPerCategory,
    ] = await Promise.all([
      db.collection("users").countDocuments(),
      db.collection("mcp_servers").countDocuments(),
      db.collection("custom_mcp_servers").countDocuments(),
      db.collection("project_profiles").countDocuments(),
      db
        .collection("users")
        .find()
        .sort({ createdAt: -1 })
        .limit(7)
        .toArray(),
      db
        .collection("users")
        .countDocuments({
          lastLogin: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        }),
      db
        .collection("custom_mcp_servers")
        .aggregate([
          { $group: { _id: "$userId", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ])
        .toArray(),
    ]);

    // Get user growth over last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const userGrowth = await db
      .collection("users")
      .aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ])
      .toArray();

    // Get custom server activity over last 30 days
    const serverActivity = await db
      .collection("custom_mcp_servers")
      .aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ])
      .toArray();

    // Get provider distribution
    const providerDistribution = await db
      .collection("users")
      .aggregate([
        { $group: { _id: "$provider", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ])
      .toArray();

    // Get role distribution
    const roleDistribution = await db
      .collection("users")
      .aggregate([
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ])
      .toArray();

    return NextResponse.json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalServers,
          totalCustomServers,
          totalProfiles,
          activeUsers,
          adminUsers: roleDistribution.find((r) => r._id === "admin")?.count || 0,
        },
        charts: {
          userGrowth: userGrowth.map((item) => ({
            date: item._id,
            count: item.count,
          })),
          serverActivity: serverActivity.map((item) => ({
            date: item._id,
            count: item.count,
          })),
          providerDistribution: providerDistribution.map((item) => ({
            provider: item._id || "unknown",
            count: item.count,
          })),
          topContributors: serversPerCategory.map((item) => ({
            userId: item._id,
            count: item.count,
          })),
        },
        recent: {
          users: recentUsers.map((user) => ({
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            provider: user.provider,
            createdAt: user.createdAt,
          })),
        },
      },
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch admin stats" },
      { status: 500 }
    );
  }
}
