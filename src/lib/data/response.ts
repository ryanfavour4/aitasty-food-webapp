/**
 * Standardized response and error structures for Server Actions and data handling.
 * Provides clear, predictable types for data passing between Server and Client Components.
 */

export interface ActionSuccess<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ActionError {
  success: false;
  error: string;
  fieldErrors?: Record<string, string>;
  code?: string;
}

export type ActionResponse<T> = ActionSuccess<T> | ActionError;

/**
 * Creates a standard successful action response.
 */
export function actionSuccess<T>(data: T, message?: string): ActionSuccess<T> {
  return {
    success: true,
    data,
    ...(message ? { message } : {}),
  };
}

/**
 * Creates a standard error action response.
 */
export function actionError(
  error: string,
  fieldErrors?: Record<string, string>,
  code?: string
): ActionError {
  return {
    success: false,
    error,
    ...(fieldErrors ? { fieldErrors } : {}),
    ...(code ? { code } : {}),
  };
}

/**
 * Safely handles unexpected server exceptions in Server Actions.
 * Normalizes unknown errors without exposing internal database details or stack traces.
 */
export function handleActionError(
  err: unknown,
  fallbackMessage = "An unexpected error occurred. Please try again."
): ActionError {
  if (err instanceof Error) {
    // If it's a known application error, pass its message
    if (
      err.name === "AuthenticationError" ||
      err.name === "AuthorizationError" ||
      err.name === "ValidationError"
    ) {
      return actionError(err.message, undefined, err.name);
    }

    // In non-production, log the details for development debugging
    if (process.env.NODE_ENV !== "production") {
      console.error("[Action Error]:", err);
    }

    // In production, mask unhandled internal errors
    return actionError(fallbackMessage);
  }

  return actionError(fallbackMessage);
}
