import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import User from "@/lib/db/models/user.model";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { sanitizeUser } from "@/lib/auth/guards";
import { registerSchema } from "@/lib/validations/auth";
import { rateLimiter, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    // Rate limit: 5 registration requests per 60 seconds per IP
    const ip = getClientIp(request);
    const limitResult = rateLimiter.check(`register:${ip}`, 5, 60);

    if (!limitResult.allowed) {
      return NextResponse.json(
        {
          error: `Too many registration attempts. Please try again in ${limitResult.resetInSeconds} seconds.`,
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

    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage =
        validation.error.issues[0]?.message || "Validation failed.";
      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }

    const { name, email, password } = validation.data;

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);

    // Enforce role: "customer" on all self-registrations; ignore any client-supplied role
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "customer",
      authProvider: "credentials",
      isActive: true,
    });

    await createSession(newUser._id.toString());

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully.",
        user: sanitizeUser(newUser),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during registration." },
      { status: 500 }
    );
  }
}
