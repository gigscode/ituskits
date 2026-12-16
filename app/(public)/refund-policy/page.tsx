import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { FLASH_SALE_OFFER } from '@/lib/flash-sale-config'

export const metadata: Metadata = {
  title: 'Refund policy',
  description: 'Refund policy for ITU SKITS digital products, courses, and training programs.',
  alternates: { canonical: '/refund-policy' },
}

export default function RefundPolicyPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading as="h1" eyebrow="Legal" title="Refund policy" description="Last updated 16 December 2026." />
      <div className="flex flex-col gap-8 text-lg leading-[1.7] text-pretty text-foreground/85 sm:text-xl">
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Digital training and courses</h2>
          <p>
            No refunds after access is given. Because {FLASH_SALE_OFFER.productName} provides immediate digital
            onboarding, community group entry, and course access, all confirmed purchases are final once access has
            been delivered.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Duplicate charges or technical issues</h2>
          <p>
            If you were charged twice in error or experienced a technical issue accessing your training after payment,
            contact us right away so we can resolve it promptly.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Support contact</h2>
          <p>
            Email{' '}
            <a href={`mailto:${FLASH_SALE_OFFER.supportEmail}`} className="font-semibold underline underline-offset-4">
              {FLASH_SALE_OFFER.supportEmail}
            </a>{' '}
            or message WhatsApp support on{' '}
            <a
              href={`https://wa.me/${FLASH_SALE_OFFER.supportWhatsappIntl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-4"
            >
              {FLASH_SALE_OFFER.supportWhatsapp}
            </a>
            . You can also view our{' '}
            <Link href="/privacy" className="font-semibold underline underline-offset-4">
              Privacy Notice
            </Link>{' '}
            and{' '}
            <Link href="/terms" className="font-semibold underline underline-offset-4">
              Terms
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  )
}
