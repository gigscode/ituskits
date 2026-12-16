import { createHmac, timingSafeEqual } from 'node:crypto'

export type BachsCheckoutSession = {
  id: string
  checkout_url: string
  status?: string
  payment_status?: string
  pricing?: {
    amount?: string | number
    currency?: string
  }
  metadata?: Record<string, string>
}

export function getBachsConfig(): { apiKey: string; baseUrl: string; webhookSecret: string; isSandbox: boolean } | null {
  const apiKey = (process.env.BACHS_API_KEY ?? '').trim()
  if (!apiKey) return null

  const isSandbox = apiKey.startsWith('sk_sandbox_') || process.env.BACHS_ENV === 'sandbox'
  const explicitBase = (process.env.BACHS_API_BASE_URL ?? '').trim().replace(/\/+$/, '')
  const baseUrl = explicitBase || (isSandbox ? 'https://sandbox-api.bachs.io' : 'https://api.bachs.io')
  const webhookSecret = (process.env.BACHS_WEBHOOK_SECRET ?? '').trim()

  return { apiKey, baseUrl, webhookSecret, isSandbox }
}

export async function createBachsCheckoutSession(input: {
  amountNgn: number
  orderId: string
  successUrl: string
  cancelUrl: string
  metadata: Record<string, string>
}): Promise<{ ok: true; session: BachsCheckoutSession } | { ok: false; message: string }> {
  const config = getBachsConfig()
  if (!config) {
    return { ok: false, message: 'Payment gateway is not configured yet.' }
  }

  try {
    const response = await fetch(`${config.baseUrl}/v1/checkout-sessions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `order_${input.orderId}`,
      },
      body: JSON.stringify({
        pricing: {
          amount: input.amountNgn.toFixed(2),
          currency: 'NGN',
        },
        payment_method_types: ['NGN_CARD', 'NGN_BANK_TRANSFER'],
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        metadata: input.metadata,
      }),
      cache: 'no-store',
    })

    if (!response.ok) {
      return { ok: false, message: 'Could not start Bachs checkout. Please try again.' }
    }

    const data = (await response.json()) as BachsCheckoutSession
    if (!data?.id || !data?.checkout_url) {
      return { ok: false, message: 'Payment provider returned an incomplete checkout session.' }
    }

    return { ok: true, session: data }
  } catch {
    return { ok: false, message: 'Unable to reach the payment provider. Please check your connection and try again.' }
  }
}

export async function getBachsCheckoutSession(
  sessionId: string,
): Promise<{ ok: true; session: BachsCheckoutSession } | { ok: false; message: string }> {
  const config = getBachsConfig()
  if (!config) {
    return { ok: false, message: 'Payment gateway is not configured yet.' }
  }

  try {
    const response = await fetch(`${config.baseUrl}/v1/checkout-sessions/${encodeURIComponent(sessionId)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      return { ok: false, message: 'Could not verify payment status with Bachs.' }
    }

    const data = (await response.json()) as BachsCheckoutSession
    return { ok: true, session: data }
  } catch {
    return { ok: false, message: 'Unable to verify payment right now. Please refresh in a moment.' }
  }
}

export function isBachsSessionPaid(
  session: BachsCheckoutSession,
  expectedAmountNgn: number,
  expectedCurrency: string,
): boolean {
  const paymentStatus = session.payment_status?.trim().toLowerCase()
  const paymentStatusOk = paymentStatus === 'paid' || paymentStatus === 'succeeded'
  const rawAmount = session.pricing?.amount
  const amount =
    typeof rawAmount === 'number'
      ? rawAmount
      : typeof rawAmount === 'string' && /^\d+(?:\.\d{1,2})?$/.test(rawAmount.trim())
        ? Number(rawAmount)
        : Number.NaN
  const expectedCurrencyCode = expectedCurrency.trim().toUpperCase()
  const currency = session.pricing?.currency?.trim().toUpperCase()

  return (
    paymentStatusOk &&
    Number.isFinite(amount) &&
    Number.isFinite(expectedAmountNgn) &&
    expectedAmountNgn > 0 &&
    amount === expectedAmountNgn &&
    Boolean(expectedCurrencyCode) &&
    currency === expectedCurrencyCode
  )
}

function safeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

export function verifyBachsWebhookSignature(input: {
  rawBody: string
  signatureV2Header: string | null
  signatureV1Header: string | null
  timestampHeader: string | null
}): boolean {
  const config = getBachsConfig()
  if (!config?.webhookSecret) return false

  const nowSeconds = Math.floor(Date.now() / 1000)

  if (input.signatureV2Header) {
    const parts = input.signatureV2Header.split(',').map((p) => p.trim())
    const timestampPart = parts.find((p) => p.startsWith('t='))?.slice(2) ?? ''
    const signatures = parts.filter((p) => p.startsWith('v1=')).map((p) => p.slice(3))

    const parsedTs = Number.parseInt(timestampPart, 10)
    if (!Number.isFinite(parsedTs) || Math.abs(nowSeconds - parsedTs) > 300) {
      return false
    }

    const expected = createHmac('sha256', config.webhookSecret)
      .update(`${timestampPart}.${input.rawBody}`)
      .digest('hex')

    return signatures.some((sig) => safeHexEqual(sig, expected))
  }

  if (input.signatureV1Header && input.timestampHeader) {
    const parsedTs = Number.parseInt(input.timestampHeader, 10)
    if (!Number.isFinite(parsedTs) || Math.abs(nowSeconds - parsedTs) > 300) {
      return false
    }

    const expected = createHmac('sha256', config.webhookSecret)
      .update(`${input.timestampHeader}.${input.rawBody}`)
      .digest('hex')

    return safeHexEqual(input.signatureV1Header.trim(), expected)
  }

  return false
}
