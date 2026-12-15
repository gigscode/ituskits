import { createHmac, randomBytes } from 'node:crypto'

// Per-process ephemeral salt so raw IPs are never stored in memory or logs.
const processSalt = randomBytes(32)

type Bucket = {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS = 5

export function hashRateLimitKey(rawIdentifier: string): string {
  return createHmac('sha256', processSalt).update(rawIdentifier).digest('hex')
}

export function checkRateLimit(hashedKey: string): { allowed: boolean } {
  const now = Date.now()

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key)
    }
  }

  const current = buckets.get(hashedKey)
  if (!current || current.resetAt <= now) {
    buckets.set(hashedKey, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true }
  }

  if (current.count >= MAX_REQUESTS) {
    return { allowed: false }
  }

  current.count += 1
  return { allowed: true }
}
