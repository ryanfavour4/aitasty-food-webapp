export type ClassValue =
  | string
  | number
  | boolean
  | undefined
  | null
  | unknown;

/**
 * Utility for combining conditional CSS class names without external dependencies.
 */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}
