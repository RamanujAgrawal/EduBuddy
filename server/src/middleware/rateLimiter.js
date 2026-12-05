/**
 * Lightweight sliding-window in-memory rate limiter for AI endpoints.
 * Protects Groq API quota per authenticated user (or IP fallback).
 */
export function createRateLimiter({ windowMs = 60_000, maxRequests = 20 } = {}) {
  const hits = new Map();

  const cleanupTimer = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, timestamps] of hits.entries()) {
      const recent = timestamps.filter((ts) => ts > cutoff);
      if (recent.length === 0) {
        hits.delete(key);
      } else {
        hits.set(key, recent);
      }
    }
  }, windowMs);

  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return function rateLimitMiddleware(req, res, next) {
    const key = req.clerkUserId || req.ip || 'anonymous';
    const now = Date.now();
    const cutoff = now - windowMs;

    const existing = hits.get(key) || [];
    const recent = existing.filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: `Too many AI requests. Please wait ${retryAfterSec}s before trying again.`,
        retryAfter: retryAfterSec,
      });
    }

    recent.push(now);
    hits.set(key, recent);
    next();
  };
}
