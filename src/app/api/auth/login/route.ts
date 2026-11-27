import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import User from "@/lib/db/models/user.model";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { sanitizeUser } from "@/lib/auth/guards";
import { loginSchema } from "@/lib/validations/auth";
import { rateLimiter, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    // Rate limit: 5 login requests per 60 seconds per IP
    const ip = getClientIp(request);
    const limitResult = rateLimiter.check(`login:${ip}`, 5, 60);

    if (!limitResult.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please try again in ${limitResult.resetInSeconds} seconds.`,
          retryAfter: limitResult.resetInSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(limitResult.resetInSeconds),
            "X-RateLimit-Limit": "5",
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(limitResult.resetInSeconds),
          },
        }
      );
    }

    const body = await request.json().catch(() => null);

    if (!body) {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage =
        validation.error.issues[0]?.message || "Validation failed.";
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    const { email, password } = validation.data;

    await connectDB();

    const user = await User.findOne({ email });

    // Generic error to prevent email enumeration
    const genericErrorMessage = "Invalid email or password.";

    if (!user) {
      return NextResponse.json({ error: genericErrorMessage }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json(
        { error: "Account is inactive. Please contact support." },
        { status: 403 }
      );
    }

    // Accounts created with Google OAuth may not have a password
    if (!user.password) {
      return NextResponse.json({ error: genericErrorMessage }, { status: 401 });
    }

    const isPasswordValid = await verifyPassword(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json({ error: genericErrorMessage }, { status: 401 });
    }

    await createSession(user._id.toString());

    return NextResponse.json(
      {
        success: true,
        message: "Logged in successfully.",
        user: sanitizeUser(user),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during login." },
      { status: 500 }
    );
  }
}
