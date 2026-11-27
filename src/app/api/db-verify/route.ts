import { connection, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";

export async function GET() {
  // Ensure this handler executes strictly at request time, never during build prerendering
  await connection();

  // Restrict endpoint to development environment to prevent infrastructure reconnaissance in production
  if (process.env.NODE_ENV === "production") {
    return new NextResponse(null, { status: 404 });
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    return NextResponse.json(
      {
        configured: false,
        connected: false,
        message: "MONGODB_URI is not defined in .env.local.",
      },
      { status: 200 }
    );
  }

  // Detect unreplaced placeholder password
  if (uri.includes("<db_password>") || uri.includes("<password>")) {
    return NextResponse.json(
      {
        configured: false,
        connected: false,
        message: "Placeholder detected. Replace <db_password> in .env.local to establish a live connection.",
      },
      { status: 200 }
    );
  }

  try {
    const mongoose = await connectDB();
    const isConnected = mongoose.connection.readyState === 1;

    // Return minimal status without exposing internal database names or connection metadata
    return NextResponse.json(
      {
        configured: true,
        connected: isConnected,
        message: isConnected ? "Database connected successfully." : "Database connection pending.",
      },
      { status: 200 }
    );
  } catch (error) {
    // Log detailed error server-side only; never leak error details or connection strings to the client
    console.error("Database connection verification error:", error);

    return NextResponse.json(
      {
        configured: true,
        connected: false,
        message: "Failed to connect to the database.",
      },
      { status: 500 }
    );
  }
}
