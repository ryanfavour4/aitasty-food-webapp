import "server-only";
import { getCurrentUser } from "@/lib/auth/session";
import { IUserDocument, UserRole } from "@/lib/db/models/user.model";
export { isValidRedirectUrl, getSafeReturnUrl } from "@/lib/auth/redirect";

export class AuthenticationError extends Error {
  statusCode = 401;
  constructor(message = "Authentication required.") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends Error {
  statusCode = 403;
  constructor(message = "Access forbidden. Insufficient privileges.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  authProvider: string;
  isActive: boolean;
  createdAt?: Date;
}

export function sanitizeUser(user: IUserDocument): SafeUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    authProvider: user.authProvider,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export async function requireAuth(): Promise<IUserDocument> {
  const user = await getCurrentUser();

  if (!user || !user.isActive) {
    throw new AuthenticationError("Authentication required.");
  }

  return user;
}

export async function requireAdmin(): Promise<IUserDocument> {
  const user = await requireAuth();

  if (user.role !== "admin") {
    throw new AuthorizationError("Admin access required.");
  }

  return user;
}
