'use server'

import { z } from 'zod'
import { getOfferPricingAt } from '@/lib/flash-sale-config'
import { initializePaystackTransaction, isPaystackConfigured } from '@/lib/paystack'
import {
  attachPaystackReferenceToOrder,
  createPendingOrder,
  recordFlashSaleEvent,
  type FlashSaleEventType,
  type UtmContext,
} from '@/lib/flash-sale-db'
import { siteUrl } from '@/lib/site-config'
import { flashSaleCheckoutSchema } from '@/lib/validation'

export type CheckoutActionResult =
  | { ok: true; checkoutUrl: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[] | undefined> }

function sanitizeUtmString(value: unknown, maxLen = 120): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, maxLen) : null
}

function readUtmFromFormData(formData: FormData): UtmContext {
  return {
    utmSource: sanitizeUtmString(formData.get('utmSource')),
    utmMedium: sanitizeUtmString(formData.get('utmMedium')),
    utmCampaign: sanitizeUtmString(formData.get('utmCampaign')),
    utmContent: sanitizeUtmString(formData.get('utmContent')),
    referrer: sanitizeUtmString(formData.get('referrer'), 300),
  }
}

export async function trackFlashSaleEventAction(input: {
  eventType: Extract<FlashSaleEventType, 'page_view' | 'cta_click'>
  utm: UtmContext
}): Promise<void> {
  await recordFlashSaleEvent({
    eventType: input.eventType,
    utm: {
      utmSource: sanitizeUtmString(input.utm.utmSource),
      utmMedium: sanitizeUtmString(input.utm.utmMedium),
      utmCampaign: sanitizeUtmString(input.utm.utmCampaign),
      utmContent: sanitizeUtmString(input.utm.utmContent),
      referrer: sanitizeUtmString(input.utm.referrer, 300),
    },
  }).catch(() => undefined)
}

export async function startFlashSaleCheckoutAction(formData: FormData): Promise<CheckoutActionResult> {
  if (String(formData.get('website_url') ?? '') !== '') {
    return { ok: false, message: 'We could not start checkout. Please try again.' }
  }

  const parsed = flashSaleCheckoutSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors
    const firstError =
      fieldErrors.fullName?.[0] ??
      fieldErrors.email?.[0] ??
      fieldErrors.whatsapp?.[0] ??
      fieldErrors.agreed?.[0] ??
      'Please check your details and try again.'

    return { ok: false, message: firstError, fieldErrors }
  }

  if (!isPaystackConfigured()) {
    return { ok: false, message: 'Payments are temporarily unavailable. Please try again later or contact support.' }
  }

  const utm = readUtmFromFormData(formData)

  // Always compute price strictly on the server against fixed WAT deadline.
  const pricing = getOfferPricingAt()

  const created = await createPendingOrder({
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    whatsapp: parsed.data.whatsapp,
    amountNgn: pricing.amountNgn,
    utm,
  })

  if (!created.ok) {
    return {
      ok: false,
      message: 'Checkout service is temporarily unavailable. Please try again or message WhatsApp support.',
    }
  }

  const order = created.order
  const baseSiteUrl = siteUrl.replace(/\/+$/, '')
  const successUrl = `${baseSiteUrl}/ai-animation/thank-you?order=${encodeURIComponent(order.id)}`
  const reference = `ITUSKITS${order.id.replace(/-/g, '').toUpperCase()}`

  if (!(await attachPaystackReferenceToOrder(order.id, reference))) {
    return { ok: false, message: 'Could not prepare your payment. Please try again.' }
  }

  const paystackRes = await initializePaystackTransaction({
    amountNgn: pricing.amountNgn,
    email: order.email,
    reference,
    callbackUrl: successUrl,
    metadata: {
      order_id: order.id,
      buyer_name: order.full_name,
      buyer_email: order.email,
      buyer_whatsapp: order.whatsapp,
      utm_source: order.utm_source ?? '',
      utm_medium: order.utm_medium ?? '',
      utm_campaign: order.utm_campaign ?? '',
    },
  })

  if (!paystackRes.ok) {
    return { ok: false, message: paystackRes.message }
  }

  await recordFlashSaleEvent({
    eventType: 'checkout_started',
    utm,
    orderId: order.id,
  }).catch(() => undefined)

  return { ok: true, checkoutUrl: paystackRes.authorizationUrl }
}
