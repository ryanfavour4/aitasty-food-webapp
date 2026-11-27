import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db/connection";
import User from "@/lib/db/models/user.model";
import { verifyGoogleIdToken } from "@/lib/auth/google";
import { createSession } from "@/lib/auth/session";
import { sanitizeUser } from "@/lib/auth/guards";
import { rateLimiter, getClientIp } from "@/lib/security/rate-limit";

const googleAuthSchema = z.object({
  idToken: z
    .string()
    .min(1, "Google ID token must not be empty."),
});

export async function POST(request: Request) {
  try {
    // Rate limit: 10 Google authentication requests per 60 seconds per IP
    const ip = getClientIp(request);
    const limitResult = rateLimiter.check(`google:${ip}`, 10, 60);

    if (!limitResult.allowed) {
      return NextResponse.json(
        {
          error: `Too many authentication attempts. Please try again in ${limitResult.resetInSeconds} seconds.`,
          retryAfter: limitResult.resetInSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(limitResult.resetInSeconds),
            "X-RateLimit-Limit": "10",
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

    const validation = googleAuthSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "A valid Google ID token is required." },
        { status: 400 }
      );
    }

    const { idToken } = validation.data;

    let googleUser;
    try {
      googleUser = await verifyGoogleIdToken(idToken);
    } catch (verifyError) {
      console.error("Google ID token verification failed:", verifyError);
      return NextResponse.json(
        { error: "Invalid or expired Google authentication token." },
        { status: 401 }
      );
    }

    await connectDB();

    // 1. Check if user already exists with this Google ID
    let user = await User.findOne({ googleId: googleUser.googleId });

    if (user) {
      if (!user.isActive) {
        return NextResponse.json(
          { error: "Account is inactive. Please contact support." },
          { status: 403 }
        );
      }

      await createSession(user._id.toString());

      return NextResponse.json(
        {
          success: true,
          message: "Authenticated successfully with Google.",
          user: sanitizeUser(user),
        },
        { status: 200 }
      );
    }

    // 2. Check if a user with this email exists under a different auth provider
    const existingEmailUser = await User.findOne({ email: googleUser.email });

    if (existingEmailUser) {
      // Disallow silent account linking to prevent account takeover vectors
      return NextResponse.json(
        {
          error:
            "An account with this email already exists using email and password. Please log in with your password.",
        },
        { status: 409 }
      );
    }

    // 3. Create new user with Google as authentication provider
    user = await User.create({
      name: googleUser.name,
      email: googleUser.email,
      googleId: googleUser.googleId,
      authProvider: "google",
      role: "customer",
      isActive: true,
    });

    await createSession(user._id.toString());

    return NextResponse.json(
      {
        success: true,
        message: "Google account registered and authenticated.",
        user: sanitizeUser(user),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Google authentication error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during Google authentication." },
      { status: 500 }
    );
  }
}
