import { z } from "zod";

export interface ValidationSuccess<T> {
  success: true;
  data: T;
  errors?: never;
  firstError?: never;
}

export interface ValidationFailure {
  success: false;
  data?: never;
  errors: Record<string, string>;
  firstError: string;
}

export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

/**
 * Converts a ZodError into a flat map of field paths to error messages.
 */
export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.join(".") || "_root";
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  }
  return errors;
}

/**
 * Validates unknown data against a Zod schema and returns a structured result
 * suitable for both API responses and UI form state.
 */
export function validateData<T>(
  schema: z.ZodType<T>,
  data: unknown
): ValidationResult<T> {
  const result = schema.safeParse(data);

  if (result.success) {
    return {
      success: true,
      data: result.data,
    };
  }

  return {
    success: false,
    errors: formatZodErrors(result.error),
    firstError: result.error.issues[0]?.message || "Validation failed.",
  };
}
