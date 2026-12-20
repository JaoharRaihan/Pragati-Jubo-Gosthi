const globalRateStore = globalThis as unknown as {
  _pjgRateLimit?: Map<string, number[]>;
};

const store =
  globalRateStore._pjgRateLimit ??
  (globalRateStore._pjgRateLimit = new Map<string, number[]>());

export function getClientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return headers.get("x-real-ip") || "unknown";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const prev = store.get(key) || [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= maxRequests) {
    store.set(key, active);
    return false;
  }
  active.push(now);
  store.set(key, active);
  if (store.size > 5000) {
    // Prevent unbounded memory growth across warm serverless invocations
    const oldestKey = store.keys().next().value;
    if (oldestKey) store.delete(oldestKey);
  }
  return true;
}
