import { FLASH_SALE_OFFER } from '@/lib/flash-sale-config'
import { supabaseRest } from '@/lib/supabase-rest'

export type FlashSaleOrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled'
export type FlashSaleEventType = 'page_view' | 'cta_click' | 'checkout_started' | 'payment_completed'

export type UtmContext = {
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  utmContent: string | null
  referrer: string | null
}

export type FlashSaleOrder = {
  id: string
  full_name: string
  email: string
  whatsapp: string
  product_name: string
  amount_ngn: number
  currency: string
  status: FlashSaleOrderStatus
  payment_provider: string
  bachs_session_id: string | null
  payment_reference: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  referrer: string | null
  email_sent_at: string | null
  paid_at: string | null
  created_at: string
  updated_at: string
}

export type FlashSaleEventRow = {
  id: string
  event_type: FlashSaleEventType
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  order_id: string | null
  created_at: string
}

export type SourceBreakdownRow = {
  source: string
  pageViews: number
  ctaClicks: number
  checkoutsStarted: number
  paidOrders: number
  revenueNgn: number
}

export type StudioSalesSummary = {
  totalOrders: number
  paidOrders: number
  totalRevenueNgn: number
  pageViews: number
  ctaClicks: number
  checkoutsStarted: number
  bySource: SourceBreakdownRow[]
  recentPaidOrders: FlashSaleOrder[]
}

function describeSalesRequestFailure(result: {
  ok: false
  status: number
  reason: 'not_configured' | 'failed'
}): string {
  if (result.reason === 'not_configured') return 'server Supabase configuration is missing'
  if (result.status === 404) return 'table not found (HTTP 404)'
  if (result.status === 403) return 'database access denied (HTTP 403)'
  if (result.status === 401) {
    return 'Supabase rejected the API credentials (HTTP 401)'
  }
  return `request failed (HTTP ${result.status || 'unknown'})`
}

export function normalizeSourceLabel(rawSource: string | null | undefined): string {
  const cleaned = (rawSource ?? '').trim().toLowerCase()
  if (!cleaned) return 'Direct / Other'
  if (cleaned.includes('tiktok')) return 'TikTok'
  if (cleaned.includes('instagram') || cleaned === 'ig') return 'Instagram'
  if (cleaned.includes('facebook') || cleaned === 'fb') return 'Facebook'
  if (cleaned.includes('youtube') || cleaned === 'yt') return 'YouTube'
  if (cleaned.includes('whatsapp') || cleaned === 'wa') return 'WhatsApp'
  return cleaned.slice(0, 40)
}

export async function createPendingOrder(input: {
  fullName: string
  email: string
  whatsapp: string
  amountNgn: number
  utm: UtmContext
}): Promise<{ ok: true; order: FlashSaleOrder } | { ok: false; reason: 'not_configured' | 'failed' }> {
  const res = await supabaseRest<FlashSaleOrder[]>('flash_sale_orders', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      full_name: input.fullName,
      email: input.email,
      whatsapp: input.whatsapp,
      product_name: FLASH_SALE_OFFER.productName,
      amount_ngn: input.amountNgn,
      currency: 'NGN',
      status: 'pending',
      payment_provider: 'paystack',
      utm_source: input.utm.utmSource,
      utm_medium: input.utm.utmMedium,
      utm_campaign: input.utm.utmCampaign,
      utm_content: input.utm.utmContent,
      referrer: input.utm.referrer,
    }),
  })

  if (!res.ok || !res.data?.[0]) {
    return { ok: false, reason: res.ok ? 'failed' : res.reason }
  }

  return { ok: true, order: res.data[0] }
}

export async function attachBachsSessionToOrder(orderId: string, sessionId: string): Promise<boolean> {
  const res = await supabaseRest(`flash_sale_orders?id=eq.${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    body: JSON.stringify({
      bachs_session_id: sessionId,
      updated_at: new Date().toISOString(),
    }),
  })
  return res.ok
}

export async function attachPaystackReferenceToOrder(orderId: string, reference: string): Promise<boolean> {
  const res = await supabaseRest(`flash_sale_orders?id=eq.${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    body: JSON.stringify({
      payment_provider: 'paystack',
      payment_reference: reference,
      updated_at: new Date().toISOString(),
    }),
  })
  return res.ok
}

export async function getOrderById(orderId: string): Promise<FlashSaleOrder | null> {
  const res = await supabaseRest<FlashSaleOrder[]>(
    `flash_sale_orders?id=eq.${encodeURIComponent(orderId)}&select=*&limit=1`,
  )
  return res.ok ? res.data?.[0] ?? null : null
}

export async function getOrderByPaymentReference(reference: string): Promise<FlashSaleOrder | null> {
  const res = await supabaseRest<FlashSaleOrder[]>(
    `flash_sale_orders?payment_reference=eq.${encodeURIComponent(reference)}&select=*&limit=1`,
  )
  return res.ok ? res.data?.[0] ?? null : null
}

export async function getOrderBySessionId(sessionId: string): Promise<FlashSaleOrder | null> {
  const res = await supabaseRest<FlashSaleOrder[]>(
    `flash_sale_orders?bachs_session_id=eq.${encodeURIComponent(sessionId)}&select=*&limit=1`,
  )
  return res.ok ? res.data?.[0] ?? null : null
}

export async function recordFlashSaleEvent(input: {
  eventType: FlashSaleEventType
  utm: UtmContext
  orderId?: string | null
}): Promise<void> {
  await supabaseRest('flash_sale_events', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      event_type: input.eventType,
      utm_source: input.utm.utmSource,
      utm_medium: input.utm.utmMedium,
      utm_campaign: input.utm.utmCampaign,
      utm_content: input.utm.utmContent,
      referrer: input.utm.referrer,
      order_id: input.orderId ?? null,
    }),
  })
}

export async function markOrderFailed(orderId: string, status: 'failed' | 'cancelled'): Promise<void> {
  await supabaseRest(
    `flash_sale_orders?id=eq.${encodeURIComponent(orderId)}&status=eq.pending`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        status,
        updated_at: new Date().toISOString(),
      }),
    },
  )
}

export async function confirmOrderPaidIdempotent(
  order: FlashSaleOrder,
  paymentReference: string,
): Promise<FlashSaleOrder> {
  const nowIso = new Date().toISOString()

  // Atomic conditional update so redirect verify + webhook never double-trigger events or emails.
  const patchRes = await supabaseRest<FlashSaleOrder[]>(
    `flash_sale_orders?id=eq.${encodeURIComponent(order.id)}&status=neq.paid`,
    {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        status: 'paid',
        payment_reference: paymentReference,
        paid_at: nowIso,
        updated_at: nowIso,
      }),
    },
  )

  const transitioned = patchRes.ok && Boolean(patchRes.data?.[0])
  const currentOrder = transitioned ? patchRes.data[0] : (await getOrderById(order.id)) ?? order

  if (transitioned) {
    await recordFlashSaleEvent({
      eventType: 'payment_completed',
      orderId: currentOrder.id,
      utm: {
        utmSource: currentOrder.utm_source,
        utmMedium: currentOrder.utm_medium,
        utmCampaign: currentOrder.utm_campaign,
        utmContent: currentOrder.utm_content,
        referrer: currentOrder.referrer,
      },
    })
  }

  return currentOrder
}

export async function getStudioSalesSummary(): Promise<
  { ok: true; summary: StudioSalesSummary } | { ok: false; message: string }
> {
  const [ordersRes, eventsRes] = await Promise.all([
    supabaseRest<FlashSaleOrder[]>(
      'flash_sale_orders?select=*&order=created_at.desc&limit=500',
    ),
    supabaseRest<FlashSaleEventRow[]>(
      'flash_sale_events?select=id,event_type,utm_source,utm_medium,utm_campaign,order_id,created_at&order=created_at.desc&limit=2000',
    ),
  ])

  if (!ordersRes.ok || !eventsRes.ok) {
    const failures: string[] = []
    if (!ordersRes.ok) failures.push(`orders table: ${describeSalesRequestFailure(ordersRes)}`)
    if (!eventsRes.ok) failures.push(`events table: ${describeSalesRequestFailure(eventsRes)}`)

    return {
      ok: false,
      message: `Could not load flash-sale data (${failures.join('; ')}). Confirm the Supabase project and server key match, and that service_role has table permissions.`,
    }
  }

  const orders = ordersRes.data ?? []
  const events = eventsRes.data ?? []
  const paidOrders = orders.filter((o) => o.status === 'paid')

  const sourceMap = new Map<string, SourceBreakdownRow>()
  const ensureSource = (raw: string | null) => {
    const label = normalizeSourceLabel(raw)
    const existing = sourceMap.get(label)
    if (existing) return existing
    const created: SourceBreakdownRow = {
      source: label,
      pageViews: 0,
      ctaClicks: 0,
      checkoutsStarted: 0,
      paidOrders: 0,
      revenueNgn: 0,
    }
    sourceMap.set(label, created)
    return created
  }

  let pageViews = 0
  let ctaClicks = 0
  let checkoutsStarted = 0

  for (const ev of events) {
    const row = ensureSource(ev.utm_source)
    if (ev.event_type === 'page_view') {
      row.pageViews += 1
      pageViews += 1
    } else if (ev.event_type === 'cta_click') {
      row.ctaClicks += 1
      ctaClicks += 1
    } else if (ev.event_type === 'checkout_started') {
      row.checkoutsStarted += 1
      checkoutsStarted += 1
    }
  }

  for (const order of paidOrders) {
    const row = ensureSource(order.utm_source)
    row.paidOrders += 1
    row.revenueNgn += order.amount_ngn
  }

  const bySource = Array.from(sourceMap.values()).sort(
    (a, b) => b.revenueNgn - a.revenueNgn || b.paidOrders - a.paidOrders || b.pageViews - a.pageViews,
  )

  return {
    ok: true,
    summary: {
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      totalRevenueNgn: paidOrders.reduce((sum, o) => sum + o.amount_ngn, 0),
      pageViews,
      ctaClicks,
      checkoutsStarted,
      bySource,
      recentPaidOrders: paidOrders.slice(0, 25),
    },
  }
}
