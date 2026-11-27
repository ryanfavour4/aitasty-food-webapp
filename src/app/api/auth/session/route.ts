import { connection, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { sanitizeUser } from "@/lib/auth/guards";

export async function GET() {
  // Ensure request-time evaluation under Next.js 16 cacheComponents
  await connection();

  try {
    const result = await getSession();

    if (!result) {
      return NextResponse.json(
        {
          authenticated: false,
          user: null,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        user: sanitizeUser(result.user),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Session retrieval error:", error);
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        error: "Failed to retrieve session.",
      },
      { status: 500 }
    );
  }
}
