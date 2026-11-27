import "server-only";
import { OAuth2Client } from "google-auth-library";

export interface VerifiedGoogleUser {
  googleId: string;
  email: string;
  name: string;
}

export async function verifyGoogleIdToken(
  idToken: string
): Promise<VerifiedGoogleUser> {
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId || clientId === "your-google-client-id") {
    throw new Error("Google Client ID is not configured on the server.");
  }

  if (!idToken || typeof idToken !== "string") {
    throw new Error("A valid Google ID token is required.");
  }

  const client = new OAuth2Client(clientId);

  const ticket = await client.verifyIdToken({
    idToken,
    audience: clientId,
  });

  const payload = ticket.getPayload();

  if (!payload) {
    throw new Error("Invalid Google token payload.");
  }

  if (!payload.email_verified) {
    throw new Error("Google account email is not verified.");
  }

  if (!payload.sub || !payload.email) {
    throw new Error("Incomplete Google user profile received from token.");
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase().trim(),
    name: (payload.name || payload.email.split("@")[0]).trim(),
  };
}
