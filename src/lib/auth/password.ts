import "server-only";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export function validatePasswordStrength(password: string): {
  isValid: boolean;
  message?: string;
} {
  if (!password || typeof password !== "string") {
    return { isValid: false, message: "Password is required." };
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      isValid: false,
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
    };
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return {
      isValid: false,
      message: `Password must not exceed ${MAX_PASSWORD_LENGTH} characters.`,
    };
  }

  return { isValid: true };
}

export async function hashPassword(password: string): Promise<string> {
  const validation = validatePasswordStrength(password);
  if (!validation.isValid) {
    throw new Error(validation.message || "Invalid password.");
  }

  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  plainText: string,
  hashed: string
): Promise<boolean> {
  if (!plainText || !hashed) {
    return false;
  }

  return bcrypt.compare(plainText, hashed);
}
