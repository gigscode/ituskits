import { createHmac, timingSafeEqual } from 'node:crypto'
import type { FlashSaleOrder } from '@/lib/flash-sale-db'

export type PaystackTransaction = {
  amount: number
  currency: string
  reference: string
  status: string
}

type PaystackApiResponse<T> = {
  status?: boolean
  data?: T
}

function getPaystackSecretKey(): string {
  return (process.env.PAYSTACK_SECRET_KEY ?? '').trim()
}

export function getPaystackFallbackPaymentUrl(): string | null {
  const url = (process.env.PAYSTACK_FALLBACK_PAYMENT_URL ?? '').trim()
  return url || null
}

export function isPaystackConfigured(): boolean {
  return Boolean(getPaystackSecretKey())
}

export async function initializePaystackTransaction(input: {
  amountNgn: number
  email: string
  reference: string
  callbackUrl: string
  metadata: Record<string, string>
}): Promise<{ ok: true; authorizationUrl: string } | { ok: false; message: string }> {
  const secretKey = getPaystackSecretKey()
  if (!secretKey) return { ok: false, message: 'Paystack is not configured yet.' }

  const amountKobo = input.amountNgn * 100
  if (!Number.isSafeInteger(amountKobo) || amountKobo <= 0) {
    return { ok: false, message: 'Could not start checkout with the selected amount.' }
  }

  try {
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: input.email,
        amount: amountKobo,
        currency: 'NGN',
        reference: input.reference,
        callback_url: input.callbackUrl,
        metadata: input.metadata,
      }),
      cache: 'no-store',
    })

    const result = (await response.json()) as PaystackApiResponse<{
      authorization_url?: string
      reference?: string
    }> | null
    if (!response.ok || !result?.status || !result.data?.authorization_url) {
      return { ok: false, message: 'Could not start Paystack checkout. Please try again.' }
    }

    const authorizationUrl = new URL(result.data.authorization_url)
    if (
      authorizationUrl.protocol !== 'https:' ||
      authorizationUrl.hostname !== 'checkout.paystack.com' ||
      result.data.reference !== input.reference
    ) {
      return { ok: false, message: 'Paystack returned an invalid checkout session.' }
    }

    return { ok: true, authorizationUrl: authorizationUrl.toString() }
  } catch {
    return { ok: false, message: 'Unable to reach Paystack. Please try again.' }
  }
}

export async function verifyPaystackTransaction(
  reference: string,
): Promise<{ ok: true; transaction: PaystackTransaction } | { ok: false }> {
  const secretKey = getPaystackSecretKey()
  if (!secretKey) return { ok: false }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${secretKey}` },
        cache: 'no-store',
      },
    )
    const result = (await response.json()) as PaystackApiResponse<PaystackTransaction> | null
    const transaction = result?.data
    if (
      !response.ok ||
      !result?.status ||
      !transaction ||
      typeof transaction.amount !== 'number' ||
      typeof transaction.currency !== 'string' ||
      typeof transaction.reference !== 'string' ||
      typeof transaction.status !== 'string'
    ) {
      return { ok: false }
    }

    return { ok: true, transaction }
  } catch {
    return { ok: false }
  }
}

export function isPaystackTransactionPaid(
  transaction: PaystackTransaction,
  order: Pick<FlashSaleOrder, 'amount_ngn' | 'currency' | 'payment_reference'>,
): boolean {
  return (
    typeof transaction.status === 'string' &&
    transaction.status.trim().toLowerCase() === 'success' &&
    typeof transaction.reference === 'string' &&
    transaction.reference === order.payment_reference &&
    typeof transaction.amount === 'number' &&
    Number.isSafeInteger(transaction.amount) &&
    transaction.amount === order.amount_ngn * 100 &&
    typeof transaction.currency === 'string' &&
    transaction.currency.trim().toUpperCase() === order.currency.trim().toUpperCase()
  )
}

export function verifyPaystackWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secretKey = getPaystackSecretKey()
  if (!secretKey || !signature || !/^[a-f\d]{128}$/i.test(signature)) return false

  const received = Buffer.from(signature, 'hex')
  const expected = createHmac('sha512', secretKey).update(rawBody).digest()
  return received.length === expected.length && timingSafeEqual(received, expected)
}
