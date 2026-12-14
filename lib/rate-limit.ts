/**
 * Minimal in-memory sliding-window rate limiter.
 *
 * Caveat: state lives in a single server instance. On serverless platforms
 * (e.g. Vercel) each instance has its own memory, so this is best-effort
 * protection. For production use a shared store such as Upstash Redis.
 */
type Entry = number[];

const store = new Map<string, Entry>();

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now()
): { ok: boolean; retryAfterSec: number } {
  const recent = (store.get(key) ?? []).filter((t) => now - t < windowMs);

  if (recent.length >= limit) {
    store.set(key, recent);
    const retryAfterSec = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
    return { ok: false, retryAfterSec };
  }

  recent.push(now);
  store.set(key, recent);

  // Opportunistic cleanup so the map can't grow forever.
  if (store.size > 5000) {
    for (const [k, v] of store) {
      if (v.every((t) => now - t >= windowMs)) store.delete(k);
    }
  }

  return { ok: true, retryAfterSec: 0 };
}

export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}

/** Test helper. */
export function _resetRateLimit() {
  store.clear();
}
