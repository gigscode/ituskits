import { headers } from 'next/headers'
import { checkRateLimit, hashRateLimitKey } from '@/lib/rate-limit'

export async function checkAskRateLimit(): Promise<boolean> {
  const headerStore = await headers()
  const rawIp =
    headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headerStore.get('x-real-ip')?.trim() ||
    'unknown'

  return checkRateLimit(hashRateLimitKey(rawIp)).allowed
}
