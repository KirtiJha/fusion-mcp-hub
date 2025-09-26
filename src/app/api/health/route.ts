import connectDB from "@/lib/db/mongodb";

export async function GET() {
  try {
    // Test MongoDB connection
    await connectDB();

    return Response.json(
      {
        status: "ok",
        mongodb: "Connected",
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Health check failed:", error);

    return Response.json(
      {
        status: "error",
        mongodb: "Not Connected",
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
