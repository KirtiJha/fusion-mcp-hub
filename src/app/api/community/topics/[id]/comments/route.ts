import { NextRequest, NextResponse } from "next/server";
import { getDatabase } from "@/lib/db/mongodb";
import { auth } from "@/auth";

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const db = await getDatabase();
    const collection = db.collection("community_comments");

    const comments = await collection
      .find({ topicId: id })
      .sort({ createdAt: 1 })
      .toArray();

    return NextResponse.json({ success: true, data: comments });
  } catch (error: unknown) {
    console.error("GET /api/community/topics/[id]/comments error", error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await request.json();
    const { text } = body;
    if (!text) {
      return NextResponse.json({ success: false, error: "Comment text required" }, { status: 400 });
    }

    const db = await getDatabase();
    const collection = db.collection("community_comments");

    const doc = {
      topicId: id,
      text,
      authorEmail: session.user.email || null,
      authorId: session.user.id || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(doc);

    return NextResponse.json({ success: true, data: { ...doc, _id: result.insertedId } });
  } catch (error: unknown) {
    console.error("POST /api/community/topics/[id]/comments error", error);
    return NextResponse.json({ success: false, error: (error as Error).message }, { status: 500 });
  }
}
