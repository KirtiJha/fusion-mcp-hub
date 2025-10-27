import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { auth } from "@/auth";

export async function GET() {
  try {
    const db = await getDatabase();
    const collection = db.collection("community_topics");

    const topics = await collection
      .find({})
      .sort({ createdAt: -1 })
      .project({ _id: 1, title: 1, excerpt: 1, authorEmail: 1, createdAt: 1 })
      .toArray();

    return NextResponse.json({ success: true, data: topics });
  } catch (error: unknown) {
    console.error("GET /api/community/topics error", error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, body: content } = body;

    if (!title || !content) {
      return NextResponse.json({ success: false, error: "Title and body are required" }, { status: 400 });
    }

    const db = await getDatabase();
    const collection = db.collection("community_topics");

    const doc = {
      title,
      body: content,
      excerpt: content.slice(0, 240),
      authorEmail: session.user.email || null,
      authorId: session.user.id || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(doc);

    return NextResponse.json({ success: true, data: { ...doc, _id: result.insertedId } });
  } catch (error: unknown) {
    console.error("POST /api/community/topics error", error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
