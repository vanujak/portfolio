const DEFAULT_LIMIT = 3;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const DEFAULT_MAX_ENTRIES = 1000;

function getStore() {
  if (!globalThis.__portfolioRateLimitStore) {
    globalThis.__portfolioRateLimitStore = new Map();
  }
  return globalThis.__portfolioRateLimitStore;
}

/**
 * Extract the best-effort client IP from Vercel / reverse proxy headers.
 */
export function getClientIp(request) {
  const vercelForwardedFor = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwardedFor) {
    const first = vercelForwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

/**
 * Sliding-window in-memory rate limiter.
 * Isolated behind a small interface so a distributed store (e.g. Upstash Redis)
 * can be swapped in later without changing route handler logic.
 */
export function checkRateLimit(
  key,
  {
    limit = DEFAULT_LIMIT,
    windowMs = DEFAULT_WINDOW_MS,
    maxEntries = DEFAULT_MAX_ENTRIES,
  } = {},
) {
  const store = getStore();
  const now = Date.now();
  const windowStart = now - windowMs;

  // Prune stale entries if the store reaches its bounded capacity
  if (!store.has(key) && store.size >= maxEntries) {
    for (const [entryKey, timestamps] of store.entries()) {
      const recent = timestamps.filter((ts) => ts > windowStart);
      if (recent.length === 0) {
        store.delete(entryKey);
      } else {
        store.set(entryKey, recent);
      }
    }

    // If still at capacity after pruning, evict the oldest key
    if (store.size >= maxEntries) {
      const oldestKey = store.keys().next().value;
      if (oldestKey !== undefined) {
        store.delete(oldestKey);
      }
    }
  }

  const existing = store.get(key) || [];
  const recentTimestamps = existing.filter((ts) => ts > windowStart);

  if (recentTimestamps.length >= limit) {
    const oldestInWindow = recentTimestamps[0];
    const resetMs = oldestInWindow + windowMs;
    const retryAfter = Math.max(1, Math.ceil((resetMs - now) / 1000));

    // Refresh insertion order & keep pruned timestamps
    store.delete(key);
    store.set(key, recentTimestamps);

    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAt: Math.ceil(resetMs / 1000),
      retryAfter,
    };
  }

  recentTimestamps.push(now);
  store.delete(key);
  store.set(key, recentTimestamps);

  const resetMs = recentTimestamps[0] + windowMs;

  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - recentTimestamps.length),
    resetAt: Math.ceil(resetMs / 1000),
    retryAfter: 0,
  };
}

/**
 * Build standard HTTP rate-limit headers from a checkRateLimit result.
 */
export function getRateLimitHeaders(result) {
  const headers = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetAt),
  };

  if (!result.allowed) {
    headers["Retry-After"] = String(result.retryAfter);
  }

  return headers;
}
