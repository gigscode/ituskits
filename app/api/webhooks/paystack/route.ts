import { NextResponse } from 'next/server'
import {
  confirmOrderPaidIdempotent,
  getOrderByPaymentReference,
} from '@/lib/flash-sale-db'
import {
  isPaystackTransactionPaid,
  verifyPaystackTransaction,
  verifyPaystackWebhookSignature,
} from '@/lib/paystack'

type PaystackWebhookPayload = {
  event?: string
  data?: {
    reference?: string
  }
}

export async function POST(request: Request) {
  const rawBody = await request.text()
  if (!verifyPaystackWebhookSignature(rawBody, request.headers.get('x-paystack-signature'))) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
  }

  let payload: PaystackWebhookPayload
  try {
    payload = JSON.parse(rawBody) as PaystackWebhookPayload
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (payload.event !== 'charge.success') {
    return NextResponse.json({ received: true })
  }

  const reference = payload.data?.reference
  if (typeof reference !== 'string' || !reference) {
    return NextResponse.json({ error: 'Missing transaction reference' }, { status: 400 })
  }

  const order = await getOrderByPaymentReference(reference)
  if (!order || order.payment_provider !== 'paystack') {
    return NextResponse.json({ received: true })
  }

  const verification = await verifyPaystackTransaction(reference)
  if (!verification.ok) {
    return NextResponse.json({ error: 'Could not verify transaction with Paystack' }, { status: 502 })
  }

  if (isPaystackTransactionPaid(verification.transaction, order)) {
    await confirmOrderPaidIdempotent(order, verification.transaction.reference)
  }

  return NextResponse.json({ received: true })
}
