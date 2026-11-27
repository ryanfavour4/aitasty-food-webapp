import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db/connection";
import Session, { ISessionDocument } from "@/lib/db/models/session.model";
import User, { IUserDocument } from "@/lib/db/models/user.model";
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
} from "@/lib/auth/constants";

export { SESSION_COOKIE_NAME, SESSION_DURATION_SECONDS };

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<string> {
  await connectDB();

  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);

  await Session.create({
    userId,
    tokenHash,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
    expires: expiresAt,
  });

  return rawToken;
}

export async function getSession(): Promise<{
  session: ISessionDocument;
  user: IUserDocument;
} | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) {
      return null;
    }

    await connectDB();
    const tokenHash = hashSessionToken(token);

    // Strictly verify expiration in query; do not rely solely on asynchronous TTL deletion
    const session = await Session.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return null;
    }

    const user = await User.findById(session.userId);

    // Reject inactive or missing users
    if (!user || !user.isActive) {
      return null;
    }

    return { session, user };
  } catch (error) {
    console.error("Error retrieving session:", error);
    return null;
  }
}

export async function getCurrentUser(): Promise<IUserDocument | null> {
  const result = await getSession();
  return result?.user || null;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  try {
    if (token) {
      await connectDB();
      const tokenHash = hashSessionToken(token);
      await Session.deleteOne({ tokenHash });
    }
  } catch (error) {
    console.error("Error destroying session from database:", error);
  } finally {
    cookieStore.delete(SESSION_COOKIE_NAME);
  }
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
