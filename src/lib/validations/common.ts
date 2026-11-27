import { z } from "zod";

/**
 * Reusable common Zod validation schemas.
 * Preserves strict security and data hygiene conventions.
 */

export const emailSchema = z
  .string()
  .trim()
  .email("Please provide a valid email address.")
  .toLowerCase();

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password must not exceed 128 characters.");

export const loginPasswordSchema = z
  .string()
  .min(1, "Password is required.");

export const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(100, "Name must not exceed 100 characters.");

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid identifier format.");

export const positiveNumberSchema = z
  .number()
  .min(0, "Value must be zero or greater.");
