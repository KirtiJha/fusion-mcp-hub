import { NextRequest, NextResponse } from "next/server";
import { resetPassword } from "@/lib/db/users";
import { z } from "zod";

const schema = z.object({
  token: z.string(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const validationResult = schema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: validationResult.error.errors[0].message },
        { status: 400 }
      );
    }

    const { token, password } = validationResult.data;

    const success = await resetPassword(token, password);

    if (success) {
      return NextResponse.json(
        {
          message:
            "Password reset successfully! You can now sign in with your new password.",
        },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { error: "Invalid or expired reset token" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Password reset error:", error);
    return NextResponse.json(
      { error: "Failed to reset password" },
      { status: 500 }
    );
  }
}
