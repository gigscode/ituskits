import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function PartnershipCallout() {
  return (
    <section aria-labelledby="partnership-callout-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
      <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
        <SectionHeading
          id="partnership-callout-heading"
          eyebrow="Business partnerships"
          title="Let’s create something people will remember."
          description="We work with brands and creative partners interested in bringing original African stories and characters to new audiences."
        />
        <Link
          href="/partnerships"
          className={cn(buttonVariants({ size: 'lg' }), 'h-11 shrink-0 gap-2 px-6 text-base')}
        >
          Explore Partnerships
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
