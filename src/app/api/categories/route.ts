import { NextResponse } from "next/server";
import { serverService } from "@/services/server-service";

export async function GET() {
  try {
    const categories = await serverService.getCategories();

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("Categories API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
