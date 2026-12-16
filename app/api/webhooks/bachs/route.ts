import { NextResponse } from 'next/server'
import { verifyBachsWebhookSignature } from '@/lib/bachs'
import {
  confirmOrderPaidIdempotent,
  getOrderById,
  getOrderBySessionId,
  markOrderFailed,
} from '@/lib/flash-sale-db'

type BachsWebhookPayload = {
  id?: string
  type?: string
  event?: string
  data?: {
    id?: string
    checkout_session_id?: string
    session_id?: string
    reference?: string
    status?: string
    payment_status?: string
    amount?: string | number
    currency?: string
    metadata?: Record<string, string>
  }
}

export async function POST(request: Request) {
  const rawBody = await request.text()

  const valid = verifyBachsWebhookSignature({
    rawBody,
    signatureV2Header: request.headers.get('x-bachs-signature-v2'),
    signatureV1Header: request.headers.get('x-bachs-signature'),
    timestampHeader: request.headers.get('x-bachs-timestamp'),
  })

  if (!valid) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
  }

  let payload: BachsWebhookPayload
  try {
    payload = JSON.parse(rawBody) as BachsWebhookPayload
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const eventType = payload.type ?? payload.event ?? ''
  const data = payload.data ?? {}
  const orderId = data.metadata?.order_id
  const sessionId = data.checkout_session_id ?? data.session_id ?? (eventType.startsWith('checkout.') ? data.id : undefined)

  const order =
    (orderId ? await getOrderById(orderId) : null) ??
    (sessionId ? await getOrderBySessionId(sessionId) : null)

  if (!order || order.payment_provider !== 'bachs') {
    return NextResponse.json({ received: true })
  }

  if (
    eventType === 'collection.succeeded' ||
    (eventType === 'checkout.completed' &&
      (data.payment_status === 'paid' || data.payment_status === 'succeeded' || data.status === 'paid'))
  ) {
    if (data.currency && data.currency.toUpperCase() !== 'NGN') {
      return NextResponse.json({ received: true })
    }
    if (data.amount !== undefined && Number(data.amount) < order.amount_ngn) {
      return NextResponse.json({ received: true })
    }

    const reference = data.reference ?? data.id ?? sessionId ?? order.id
    await confirmOrderPaidIdempotent(order, reference)
    return NextResponse.json({ received: true })
  }

  if (eventType === 'collection.failed' || eventType === 'checkout.expired') {
    await markOrderFailed(order.id, 'failed')
    return NextResponse.json({ received: true })
  }

  return NextResponse.json({ received: true })
}
