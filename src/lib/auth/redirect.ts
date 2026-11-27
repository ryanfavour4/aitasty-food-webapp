/**
 * Validates whether a redirect target URL is a safe, relative internal path.
 * Protects against open redirect attacks (e.g. //evil.com, https://evil.com, /\evil.com).
 */
export function isValidRedirectUrl(url: string | null | undefined): boolean {
  if (!url || typeof url !== "string") {
    return false;
  }

  const trimmed = url.trim();

  // Must begin with a single slash
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return false;
  }

  // Disallow backslashes anywhere in the path
  if (trimmed.includes("\\")) {
    return false;
  }

  // Disallow control characters or newlines
  if (/[\x00-\x1F\x7F]/.test(trimmed)) {
    return false;
  }

  try {
    // Resolve against a dummy base origin and ensure the origin doesn't change
    const dummyOrigin = "https://safe.internal.local";
    const parsed = new URL(trimmed, dummyOrigin);

    // The resolved origin must strictly match the dummy origin
    if (parsed.origin !== dummyOrigin) {
      return false;
    }

    // Protocol must remain https (not javascript:, data:, etc.)
    if (parsed.protocol !== "https:") {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Returns the provided returnUrl if valid and safe, or falls back to the specified fallback path.
 */
export function getSafeReturnUrl(
  url: string | null | undefined,
  fallback = "/"
): string {
  if (isValidRedirectUrl(url)) {
    return url!.trim();
  }
  return fallback;
}
