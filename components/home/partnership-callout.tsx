import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function PartnershipCallout() {
  return (
    <section aria-labelledby="partnership-callout-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
      <div className="grid items-center gap-8 rounded-2xl border border-border bg-card p-6 sm:p-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col items-start gap-6">
          <SectionHeading
            id="partnership-callout-heading"
            eyebrow="Brand partnerships"
            title="Put your brand inside stories people actually finish."
            description="Partner with ITU SKITS on sponsored animated episodes, licensing, creative campaigns, and merchandise built for high-trust audiences."
          />
          <Link
            href="/partnerships"
            className={cn(buttonVariants({ size: 'lg' }), 'h-12 shrink-0 gap-2 px-6 text-base')}
          >
            Explore Partnerships
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
          <Image
            src="/images/merch/navy-polo.png"
            alt="ITU SKITS branded merchandise showcase"
            fill
            sizes="(min-width: 1024px) 35vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
