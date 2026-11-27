import { z } from "zod";
import {
  emailSchema,
  passwordSchema,
  loginPasswordSchema,
  nameSchema,
} from "./common";

/**
 * Shared authentication validation schemas.
 * Ensures consistent validation between API endpoints and future UI forms.
 */

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
