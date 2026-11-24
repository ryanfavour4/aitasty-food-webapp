import { connection, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";

export async function GET() {
  // Ensure this handler executes strictly at request time, never during build prerendering
  await connection();

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    return NextResponse.json(
      {
        configured: false,
        connected: false,
        message: "MONGODB_URI is not defined. Please define it in .env.local.",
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
        message:
          "Placeholder <db_password> detected. Replace with the actual database password in .env.local to verify a live connection.",
      },
      { status: 200 }
    );
  }

  try {
    const mongoose = await connectDB();
    const isConnected = mongoose.connection.readyState === 1;

    return NextResponse.json(
      {
        configured: true,
        connected: isConnected,
        database: mongoose.connection.name,
        message: isConnected
          ? "Successfully connected to MongoDB Atlas."
          : "MongoDB connection initiated but readyState is not yet connected.",
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        configured: true,
        connected: false,
        message: "Failed to connect to MongoDB Atlas.",
        error: error instanceof Error ? error.message : "Unknown connection error",
      },
      { status: 500 }
    );
  }
}
