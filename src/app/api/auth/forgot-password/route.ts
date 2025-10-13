import { NextRequest, NextResponse } from "next/server";
import { generatePasswordResetToken, getUserByEmail } from "@/lib/db/users";
import { sendPasswordResetEmail } from "@/lib/email";
import { z } from "zod";

const schema = z.object({
  email: z.string().email("Invalid email address"),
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

    const { email } = validationResult.data;

    // Check if user exists
    const user = await getUserByEmail(email);

    // Always return success to prevent email enumeration attacks
    // But only send email if user exists
    if (user) {
      const token = await generatePasswordResetToken(email);
      await sendPasswordResetEmail(email, token);
    }

    return NextResponse.json(
      {
        message:
          "If an account exists with this email, you will receive password reset instructions.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Password reset request error:", error);
    return NextResponse.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
}
