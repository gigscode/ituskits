import type { Metadata } from 'next'
import Image from 'next/image'
import { CreativeBlob } from '@/components/creative-blob'
import { PartnershipForm } from '@/components/partnership-form'
import { SectionHeading } from '@/components/section-heading'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Partnerships',
  description:
    'Partner with ITU SKITS on sponsored episodes, brand integrations, character collaborations, campaigns, merchandise, licensing and publishing.',
  alternates: { canonical: '/partnerships' },
}

const offerings = [
  {
    number: '01',
    tag: 'Flagship format',
    title: 'Sponsored animated episodes',
    description:
      'A story built around your brand’s message, produced as an ITU SKITS episode with clear sponsorship labelling.',
    spanClassName: 'md:col-span-7',
    cardClassName:
      'bg-[#2C1A12] text-[#FAF5EE] rounded-[34px_14px_38px_18px] hover:-rotate-[0.6deg]',
    tagClassName: 'bg-[#FFBA38] text-[#2C1A12]',
    descClassName: 'text-[#FAF5EE]/85',
    blobVariant: 0 as const,
    blobClassName: '-right-8 -bottom-10 size-48 text-[#E86A58]/35',
    blobAccentClassName: 'fill-[#FFBA38]',
  },
  {
    number: '02',
    tag: 'In-story',
    title: 'Brand integrations',
    description: 'Products or services that appear naturally inside stories, where the fit is right for the characters.',
    spanClassName: 'md:col-span-5',
    cardClassName:
      'bg-[#FFBA38] text-[#2C1A12] rounded-[16px_38px_20px_42px] hover:rotate-[0.7deg]',
    tagClassName: 'bg-[#2C1A12] text-[#FAF5EE]',
    descClassName: 'text-[#2C1A12]/85',
    blobVariant: 1 as const,
    blobClassName: '-top-10 -right-8 size-44 text-[#FAF5EE]/45',
    blobAccentClassName: 'fill-[#E86A58]',
  },
  {
    number: '03',
    tag: 'Co-creation',
    title: 'Character collaborations',
    description: 'Joint characters, cameos or special stories created with a brand or creative partner.',
    spanClassName: 'md:col-span-4',
    cardClassName:
      'bg-[#E86A58] text-[#2C1A12] rounded-[40px_18px_30px_14px] hover:-rotate-[0.8deg]',
    tagClassName: 'bg-[#FAF5EE] text-[#2C1A12]',
    descClassName: 'text-[#2C1A12]/90',
    blobVariant: 2 as const,
    blobClassName: '-bottom-12 -right-6 size-40 text-[#FFBA38]/50',
    blobAccentClassName: 'fill-[#2C1A12]',
  },
  {
    number: '04',
    tag: 'Launches',
    title: 'Creative campaigns',
    description: 'Short animated campaigns for launches, awareness and seasonal moments.',
    spanClassName: 'md:col-span-4',
    cardClassName:
      'bg-[#CFEFE0] text-[#173A2B] rounded-[18px_36px_14px_38px] hover:rotate-[0.6deg]',
    tagClassName: 'bg-[#173A2B] text-[#FAF5EE]',
    descClassName: 'text-[#173A2B]/85',
    blobVariant: 3 as const,
    blobClassName: '-top-10 -left-8 size-40 text-[#3DA872]/35',
    blobAccentClassName: 'fill-[#FFBA38]',
  },
  {
    number: '05',
    tag: 'Physical & digital',
    title: 'Merchandise partnerships',
    description: 'Physical and digital products that carry Itu, Oche and the wider universe.',
    spanClassName: 'md:col-span-4',
    cardClassName:
      'bg-[#22384E] text-[#FAF5EE] rounded-[28px_42px_16px_32px] hover:-rotate-[0.5deg]',
    tagClassName: 'bg-[#E86A58] text-[#FAF5EE]',
    descClassName: 'text-[#FAF5EE]/85',
    blobVariant: 4 as const,
    blobClassName: '-bottom-10 -right-8 size-44 text-[#FFBA38]/30',
    blobAccentClassName: 'fill-[#3DA872]',
  },
  {
    number: '06',
    tag: 'IP rights',
    title: 'Character licensing',
    description: 'Licensed use of approved ITU SKITS characters for products and media, under written agreement.',
    spanClassName: 'md:col-span-6',
    cardClassName:
      'bg-[#F3DFCE] text-[#2C1A12] rounded-[14px_32px_40px_22px] hover:rotate-[0.5deg]',
    tagClassName: 'bg-[#6D2E46] text-[#FAF5EE]',
    descClassName: 'text-[#2C1A12]/85',
    blobVariant: 1 as const,
    blobClassName: '-bottom-10 -right-6 size-44 text-[#E86A58]/30',
    blobAccentClassName: 'fill-[#6D2E46]',
  },
  {
    number: '07',
    tag: 'Scale',
    title: 'Publishing and distribution',
    description: 'Books, comics, broadcast and platform partnerships that bring the stories to new audiences.',
    spanClassName: 'md:col-span-6',
    cardClassName:
      'bg-[#6D2E46] text-[#FAF5EE] rounded-[36px_16px_34px_14px] hover:-rotate-[0.5deg]',
    tagClassName: 'bg-[#FFBA38] text-[#2C1A12]',
    descClassName: 'text-[#FAF5EE]/85',
    blobVariant: 2 as const,
    blobClassName: '-top-10 -right-8 size-48 text-[#E86A58]/35',
    blobAccentClassName: 'fill-[#FFBA38]',
  },
]

export default function PartnershipsPage() {
  return (
    <main id="main" className="flex flex-col">
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pt-12 pb-14 sm:px-6 sm:pt-16 md:grid-cols-[1.15fr_0.85fr] md:pb-20">
        <SectionHeading
          as="h1"
          eyebrow="Partnerships"
          title="Bring your brand into a story people actually want to watch."
          description="ITU SKITS creates original African animated stories and characters with opportunities for thoughtful brand collaborations."
        />
        <div className="relative aspect-[4/3] overflow-hidden rounded-[32px_16px_36px_16px] border border-border bg-card shadow-md">
          <Image
            src="/images/merch/navy-polo.png"
            alt="ITU SKITS branded merchandise partnership showcase"
            fill
            priority
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section aria-labelledby="offerings-heading" className="border-y border-border bg-card/50">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20">
          <SectionHeading id="offerings-heading" eyebrow="How we work together" title="Ways to partner" />

          <ul className="grid gap-6 md:grid-cols-12">
            {offerings.map((offering, index) => (
              <li
                key={offering.title}
                className={cn(
                  'group relative flex min-h-60 flex-col justify-between gap-6 overflow-hidden p-7 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl sm:p-8',
                  offering.spanClassName,
                  offering.cardClassName,
                )}
              >
                <CreativeBlob
                  variant={offering.blobVariant}
                  className={cn('absolute', offering.blobClassName)}
                  accentClassName={offering.blobAccentClassName}
                  delayMs={index * 600}
                />

                <div className="relative flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      'inline-flex rounded-full px-3.5 py-1 text-xs font-bold tracking-[0.14em] uppercase',
                      offering.tagClassName,
                    )}
                  >
                    {offering.tag}
                  </span>
                  <span className="font-display text-2xl font-extrabold opacity-55">{offering.number}</span>
                </div>

                <div className="relative flex flex-col gap-2.5">
                  <h3 className="font-display text-2xl leading-tight font-extrabold sm:text-3xl">{offering.title}</h3>
                  <p className={cn('max-w-xl text-lg leading-relaxed text-pretty', offering.descClassName)}>
                    {offering.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground">
            We share audience information only where it has been verified. We do not quote reach, impressions or
            demographics that we cannot evidence.
          </p>
        </div>
      </section>

      {siteConfig.mediaKitUrl ? (
        <section aria-labelledby="media-kit-heading" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <SectionHeading id="media-kit-heading" eyebrow="Media kit" title="Download the ITU SKITS media kit" />
            <a
              href={siteConfig.mediaKitUrl}
              className="inline-flex h-11 items-center rounded-md bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              Download media kit
            </a>
          </div>
        </section>
      ) : null}

      <section id="enquiry" aria-labelledby="enquiry-heading" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col gap-4">
            <SectionHeading id="enquiry-heading" eyebrow="Start a conversation" title="Partnership enquiry" description="Tell us about your brand and what you want to create. We reply to every serious enquiry." />
          </div>
          <div className="rounded-[28px_16px_28px_16px] border border-border bg-card p-6 sm:p-8">
            <PartnershipForm />
          </div>
        </div>
      </section>
    </main>
  )
}
