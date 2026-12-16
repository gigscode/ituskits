// Fixed deadline: December 31, 2026 at 11:59 PM West Africa Time (WAT = UTC+01:00)
export const FLASH_SALE_DEADLINE_ISO = '2026-12-31T23:59:59+01:00'
export const FLASH_SALE_DEADLINE_MS = Date.parse(FLASH_SALE_DEADLINE_ISO)

export const FLASH_PRICE_NGN = 10000
export const REGULAR_PRICE_NGN = 20000

export const FLASH_SALE_OFFER = {
  productName: 'AI Animation Starter',
  instructorName: 'Itu - Wisdom',
  trainingStartDate: 'December 28, 2026',
  whatsappGroupUrl: 'https://chat.whatsapp.com/JbgrpURJXANGHqxyLutdgb?s=sh&p=a&iam=2',
  supportEmail: 'ituwaafrica@gmail.com',
  supportWhatsapp: '07018643642',
  supportWhatsappIntl: '2347018643642',
  refundPolicyShort: 'No refunds after access is given.',
} as const

export type ActiveOfferPricing = {
  isFlashActive: boolean
  amountNgn: number
  amountFormatted: string
  regularPriceFormatted: string
  deadlineIso: string
  serverNowMs: number
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`
}

export function getOfferPricingAt(nowMs: number = Date.now()): ActiveOfferPricing {
  const isFlashActive = nowMs <= FLASH_SALE_DEADLINE_MS
  const amountNgn = isFlashActive ? FLASH_PRICE_NGN : REGULAR_PRICE_NGN

  return {
    isFlashActive,
    amountNgn,
    amountFormatted: formatNaira(amountNgn),
    regularPriceFormatted: formatNaira(REGULAR_PRICE_NGN),
    deadlineIso: FLASH_SALE_DEADLINE_ISO,
    serverNowMs: nowMs,
  }
}
