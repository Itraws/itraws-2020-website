const WINDOW_MS = 60_000
const MAX_REQUESTS = 5
const MAX_KEYS = 1000

const store = new Map<string, number[]>()

export interface RateLimitResult {
  allowed: boolean
  retryAfterSeconds: number
}

function pruneExpired(now: number): void {
  for (const [key, timestamps] of store) {
    if (!timestamps.some((timestamp) => now - timestamp < WINDOW_MS)) {
      store.delete(key)
    }
  }
}

export function checkRateLimit(key: string, now: number = Date.now()): RateLimitResult {
  if (store.size > MAX_KEYS) {
    pruneExpired(now)
  }

  const recent = (store.get(key) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS)

  if (recent.length >= MAX_REQUESTS) {
    store.set(key, recent)
    const oldest = recent[0] ?? now
    const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000))
    return { allowed: false, retryAfterSeconds }
  }

  recent.push(now)
  store.set(key, recent)
  return { allowed: true, retryAfterSeconds: 0 }
}

export function resetRateLimitStore(): void {
  store.clear()
}
