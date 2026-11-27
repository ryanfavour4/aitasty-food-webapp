import "server-only";

interface RateLimitRecord {
  count: number;
  resetAt: number; // Unix timestamp in milliseconds
}

/**
 * Maximum number of active rate-limit keys permitted in memory.
 * Prevents unbounded memory growth during high-volume distributed requests.
 */
export const MAX_RATE_LIMIT_ENTRIES = 10000;

/**
 * Lightweight, in-memory sliding window rate limiter.
 * Suitable for single-process deployments and container instances.
 * Note: Distributed, multi-instance production environments should back this
 * with an external Redis or Upstash instance.
 */
export class InMemoryRateLimiter {
  private records = new Map<string, RateLimitRecord>();
  private overflowRecords = new Map<string, RateLimitRecord>();
  private lastCleanup = Date.now();
  private readonly cleanupIntervalMs = 60 * 1000; // Sweep every 60 seconds
  private readonly maxEntries: number;

  constructor(maxEntries = MAX_RATE_LIMIT_ENTRIES) {
    this.maxEntries = maxEntries;
  }

  /**
   * Checks whether an action should be permitted under the current rate limit.
   *
   * Rate Limiting Mechanics:
   * 1. Existing tracked IPs retain their current rate-limit state and counters.
   * 2. When capacity (maxEntries) is reached and all existing entries are unexpired,
   *    existing entries are NOT evicted.
   * 3. Previously unseen IPs are routed to a shared overflow bucket with conservative limits.
   * 4. Memory is strictly bounded because the overflow bucket uses a fixed singleton key
   *    per action rather than unbounded Map allocation.
   *
   * @param key Unique identifier (e.g. `login:192.168.1.1`)
   * @param maxRequests Maximum allowed requests in the time window
   * @param windowSeconds Window length in seconds
   */
  check(
    key: string,
    maxRequests: number,
    windowSeconds: number
  ): {
    allowed: boolean;
    remaining: number;
    resetInSeconds: number;
    isOverflow?: boolean;
  } {
    const now = Date.now();
    this.periodicCleanup(now);

    const windowMs = windowSeconds * 1000;
    const existing = this.records.get(key);

    // Case 1: Existing tracked IP with an active window
    if (existing) {
      if (now < existing.resetAt) {
        if (existing.count >= maxRequests) {
          const resetInSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
          return {
            allowed: false,
            remaining: 0,
            resetInSeconds,
            isOverflow: false,
          };
        }

        existing.count += 1;
        const resetInSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
        return {
          allowed: true,
          remaining: maxRequests - existing.count,
          resetInSeconds,
          isOverflow: false,
        };
      }

      // Existing entry has expired: seamlessly reset its window without changing Map size
      existing.count = 1;
      existing.resetAt = now + windowMs;
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetInSeconds: windowSeconds,
        isOverflow: false,
      };
    }

    // Case 2: Unseen IP - check capacity before allocating a new slot
    if (this.records.size >= this.maxEntries) {
      // Purge any expired entries before falling back to overflow
      this.purgeExpired(now);
    }

    if (this.records.size < this.maxEntries) {
      // Allocate new dedicated entry for this IP
      this.records.set(key, {
        count: 1,
        resetAt: now + windowMs,
      });
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetInSeconds: windowSeconds,
        isOverflow: false,
      };
    }

    // Case 3: Map is at maximum capacity with active entries.
    // Do NOT evict existing entries. Route unseen IP to the shared overflow bucket.
    return this.checkOverflow(key, maxRequests, windowSeconds, now);
  }

  /**
   * Evaluates rate limiting in the shared overflow bucket when Map capacity is saturated.
   * Applies a conservative rate limit (min of requested quota or 5 requests per window).
   */
  private checkOverflow(
    key: string,
    maxRequests: number,
    windowSeconds: number,
    now: number
  ): {
    allowed: boolean;
    remaining: number;
    resetInSeconds: number;
    isOverflow: boolean;
  } {
    const windowMs = windowSeconds * 1000;
    // Derive endpoint prefix (e.g. `login`, `register`, `google`) for shared overflow pooling
    const prefix = key.includes(":") ? key.split(":")[0] : "global";
    const overflowKey = `${prefix}::overflow`;

    // Apply conservative rate limit to shared overflow traffic
    const conservativeLimit = Math.max(1, Math.min(maxRequests, 5));
    const overflow = this.overflowRecords.get(overflowKey);

    if (!overflow || now >= overflow.resetAt) {
      this.overflowRecords.set(overflowKey, {
        count: 1,
        resetAt: now + windowMs,
      });
      return {
        allowed: true,
        remaining: conservativeLimit - 1,
        resetInSeconds: windowSeconds,
        isOverflow: true,
      };
    }

    if (overflow.count >= conservativeLimit) {
      const resetInSeconds = Math.max(1, Math.ceil((overflow.resetAt - now) / 1000));
      return {
        allowed: false,
        remaining: 0,
        resetInSeconds,
        isOverflow: true,
      };
    }

    overflow.count += 1;
    const resetInSeconds = Math.max(1, Math.ceil((overflow.resetAt - now) / 1000));
    return {
      allowed: true,
      remaining: conservativeLimit - overflow.count,
      resetInSeconds,
      isOverflow: true,
    };
  }

  private purgeExpired(now: number): void {
    for (const [key, record] of this.records.entries()) {
      if (now >= record.resetAt) {
        this.records.delete(key);
      }
    }
  }

  private periodicCleanup(now: number): void {
    if (now - this.lastCleanup > this.cleanupIntervalMs) {
      this.lastCleanup = now;
      this.purgeExpired(now);
      for (const [key, record] of this.overflowRecords.entries()) {
        if (now >= record.resetAt) {
          this.overflowRecords.delete(key);
        }
      }
    }
  }

  /**
   * Current count of active dedicated IP keys stored in memory.
   */
  get size(): number {
    return this.records.size;
  }

  /**
   * Checks whether a specific key is actively tracked in memory.
   */
  has(key: string): boolean {
    return this.records.has(key);
  }

  /**
   * Resets all stored counters (used primarily in test suites).
   */
  reset(): void {
    this.records.clear();
    this.overflowRecords.clear();
  }
}

declare global {
  var globalRateLimiter: InMemoryRateLimiter | undefined;
}

export const rateLimiter =
  global.globalRateLimiter || new InMemoryRateLimiter();

if (!global.globalRateLimiter) {
  global.globalRateLimiter = rateLimiter;
}

/**
 * Extracts a trusted client IP address according to the configured reverse proxy strategy.
 *
 * Security Requirements:
 * 1. The reverse proxy header specified in `TRUSTED_PROXY_HEADER` (e.g. `x-real-ip`,
 *    `cf-connecting-ip`, `x-vercel-ip`) MUST be guaranteed to be overwritten or sanitized
 *    by your hosting reverse proxy or edge network before reaching the application.
 * 2. Arbitrary client-supplied `X-Forwarded-For` headers are NEVER blindly trusted to prevent
 *    spoofing attacks where attackers rotate fake leftmost IP headers.
 * 3. If a trustworthy IP cannot be established from the configured proxy header, a safe shared
 *    fallback bucket ("fallback_untrusted_client") is used. This ensures that spoofed requests
 *    are grouped together and rate-limited as a shared pool rather than bypassing the limiter.
 *
 * @param request The incoming Request object
 * @param customTrustedHeader Optional override for unit testing or specific proxy environments
 */
export function getClientIp(
  request: Request,
  customTrustedHeader?: string
): string {
  const trustedHeader =
    (customTrustedHeader || process.env.TRUSTED_PROXY_HEADER || "").toLowerCase().trim();

  if (trustedHeader) {
    const rawVal = request.headers.get(trustedHeader);
    if (rawVal) {
      const candidate = rawVal.split(",")[0].trim();
      if (isValidIp(candidate)) {
        return candidate;
      }
    }
    // Configured trusted proxy header was absent or invalid:
    // Do NOT fall back to client-controlled headers; use safe shared fallback
    return "fallback_untrusted_client";
  }

  // If no trusted proxy header is configured:
  // In non-production development, allow loopback for developer testing
  if (process.env.NODE_ENV !== "production") {
    const localRealIp = request.headers.get("x-real-ip");
    if (localRealIp && isValidIp(localRealIp.trim())) {
      return localRealIp.trim();
    }
    return "127.0.0.1";
  }

  // In production without an explicitly configured trusted proxy header, use safe shared fallback
  return "fallback_untrusted_client";
}

function isValidIp(ip: string): boolean {
  return /^[a-fA-F0-9:.]+$/.test(ip) && ip.length <= 45;
}
