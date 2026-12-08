import { Clapperboard, Film, Handshake, Megaphone, Package, Shirt, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { PartnershipForm } from '@/components/partnership-form'
import { SectionHeading } from '@/components/section-heading'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Partnerships',
  description:
    'Partner with ITU SKITS on sponsored episodes, brand integrations, character collaborations, campaigns, merchandise, licensing and publishing.',
  alternates: { canonical: '/partnerships' },
}

const offerings = [
  {
    icon: Film,
    title: 'Sponsored animated episodes',
    description: 'A story built around your brand’s message, produced as an ITU SKITS episode with clear sponsorship labelling.',
  },
  {
    icon: Sparkles,
    title: 'Brand integrations',
    description: 'Products or services that appear naturally inside stories, where the fit is right for the characters.',
  },
  {
    icon: Handshake,
    title: 'Character collaborations',
    description: 'Joint characters, cameos or special stories created with a brand or creative partner.',
  },
  {
    icon: Megaphone,
    title: 'Creative campaigns',
    description: 'Short animated campaigns for launches, awareness and seasonal moments.',
  },
  {
    icon: Shirt,
    title: 'Merchandise partnerships',
    description: 'Physical and digital products that carry Itu, Oche and the wider universe.',
  },
  {
    icon: Package,
    title: 'Character licensing',
    description: 'Licensed use of approved ITU SKITS characters for products and media, under written agreement.',
  },
  {
    icon: Clapperboard,
    title: 'Publishing and distribution',
    description: 'Books, comics, broadcast and platform partnerships that bring the stories to new audiences.',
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
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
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

      <section aria-labelledby="offerings-heading" className="border-y border-border bg-card/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20">
          <SectionHeading id="offerings-heading" eyebrow="How we work together" title="Ways to partner" />
          <ul className="grid gap-6 md:grid-cols-2">
            {offerings.map((offering) => {
              const Icon = offering.icon
              return (
                <li
                  key={offering.title}
                  className="flex items-start gap-4 rounded-xl border border-border bg-card p-6 shadow-xs"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"
                  >
                    <Icon className="size-6" />
                  </span>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-display text-2xl font-bold">{offering.title}</h3>
                    <p className="text-lg leading-relaxed text-pretty text-foreground/85">{offering.description}</p>
                  </div>
                </li>
              )
            })}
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
          <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
            <PartnershipForm />
          </div>
        </div>
      </section>
    </main>
  )
}
