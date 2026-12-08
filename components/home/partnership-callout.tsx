import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { CreativeBlob } from '@/components/creative-blob'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function PartnershipCallout() {
  return (
    <section aria-labelledby="partnership-callout-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
      <div className="group relative grid items-center gap-8 overflow-hidden rounded-[18px_40px_22px_36px] bg-[#22384E] p-6 text-[#FAF5EE] shadow-md sm:p-10 lg:grid-cols-[1.2fr_0.8fr]">
        <CreativeBlob
          variant={4}
          className="absolute -top-14 -left-12 size-52 text-[#E86A58]/25"
          accentClassName="fill-[#FFBA38]"
        />
        <div className="relative flex flex-col items-start gap-6">
          <SectionHeading
            id="partnership-callout-heading"
            eyebrow="Brand partnerships"
            title="Put your brand inside stories people actually finish."
            description="Partner with ITU SKITS on sponsored animated episodes, licensing, creative campaigns, and merchandise built for high-trust audiences."
            className="[&_p]:text-[#FAF5EE]/85"
          />
          <Link
            href="/partnerships"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'h-12 shrink-0 gap-2 bg-[#FFBA38] px-6 text-base font-bold text-[#2C1A12] hover:bg-[#FFBA38]/90',
            )}
          >
            Explore Partnerships
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-[28px_14px_30px_14px] border border-[#FAF5EE]/20 bg-muted shadow-sm transition-transform duration-500 ease-out group-hover:rotate-1">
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
