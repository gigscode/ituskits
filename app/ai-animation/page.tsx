import type { Metadata } from 'next'
import { AiAnimationFunnel } from '@/components/ai-animation-funnel'
import { FLASH_SALE_OFFER, getOfferPricingAt } from '@/lib/flash-sale-config'
import { markOrderFailed } from '@/lib/flash-sale-db'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: `${FLASH_SALE_OFFER.productName} | Year-End Training`,
  description:
    'Learn AI animation from scratch across 3 days with lifetime mentorship. No drawing skill needed.',
  alternates: { canonical: '/ai-animation' },
}

type AiAnimationPageProps = {
  searchParams: Promise<{
    checkout?: string
    order?: string
  }>
}

export default async function AiAnimationPage({ searchParams }: AiAnimationPageProps) {
  const params = await searchParams
  const initialPricing = getOfferPricingAt()

  const checkoutNotice =
    params.checkout === 'cancelled'
      ? 'cancelled'
      : params.checkout === 'failed'
        ? 'failed'
        : null

  if (params.order && (checkoutNotice === 'cancelled' || checkoutNotice === 'failed')) {
    await markOrderFailed(params.order, checkoutNotice).catch(() => undefined)
  }

  return <AiAnimationFunnel initialPricing={initialPricing} checkoutNotice={checkoutNotice} />
}
