import type { Metadata } from 'next'
import { CommunityPanel } from '@/components/community-panel'
import { CreativeBlob } from '@/components/creative-blob'
import { SectionHeading } from '@/components/section-heading'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Community',
  description:
    'Join the ITU SKITS direct community for new story drops, free animation guides, early training access, and exclusive updates.',
  alternates: { canonical: '/community' },
}

const perks = [
  {
    number: '01',
    tag: 'First look',
    title: 'Early story drops',
    description: 'Be the first to know when a new Itu & Oche episode or brand-new series goes live.',
    cardClassName: 'bg-[#E86A58] text-[#2C1A12] rounded-[34px_14px_30px_18px] hover:-rotate-[0.6deg]',
    tagClassName: 'bg-[#FAF5EE] text-[#2C1A12]',
    descClassName: 'text-[#2C1A12]/90',
    blobVariant: 1 as const,
    blobClassName: '-bottom-10 -right-8 size-40 text-[#FFBA38]/45',
    blobAccentClassName: 'fill-[#2C1A12]',
  },
  {
    number: '02',
    tag: 'Freebies',
    title: 'Free creator resources',
    description: 'Receive starter PDFs, behind-the-scenes story notes, and animation tips directly.',
    cardClassName: 'bg-[#22384E] text-[#FAF5EE] rounded-[16px_38px_18px_34px] hover:rotate-[0.6deg]',
    tagClassName: 'bg-[#FFBA38] text-[#2C1A12]',
    descClassName: 'text-[#FAF5EE]/85',
    blobVariant: 3 as const,
    blobClassName: '-top-10 -right-8 size-44 text-[#E86A58]/35',
    blobAccentClassName: 'fill-[#3DA872]',
  },
  {
    number: '03',
    tag: 'Priority',
    title: 'Launch access',
    description: 'Get first dibs when new ebooks, video training cohorts, and limited merch drop.',
    cardClassName: 'bg-[#FFBA38] text-[#2C1A12] rounded-[28px_16px_38px_14px] hover:-rotate-[0.5deg]',
    tagClassName: 'bg-[#2C1A12] text-[#FAF5EE]',
    descClassName: 'text-[#2C1A12]/85',
    blobVariant: 0 as const,
    blobClassName: '-bottom-10 -right-8 size-40 text-[#FAF5EE]/45',
    blobAccentClassName: 'fill-[#E86A58]',
  },
]

export default function CommunityPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 py-12 sm:px-6 sm:py-16">
      <CommunityPanel
        headingId="community-page-heading"
        eyebrow="Direct community"
        title="Stay connected beyond the algorithm."
        description="Get new animated stories, free resources, and early access to launches sent straight to you. No account needed."
      />

      <section aria-labelledby="community-perks-heading" className="flex flex-col gap-8">
        <SectionHeading
          as="h2"
          id="community-perks-heading"
          eyebrow="Inside the circle"
          title="What you get on the direct list"
        />
        <ul className="grid gap-6 md:grid-cols-3">
          {perks.map((perk, index) => (
            <li
              key={perk.title}
              className={cn(
                'group relative flex min-h-60 flex-col justify-between gap-6 overflow-hidden p-7 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl sm:p-8',
                perk.cardClassName,
              )}
            >
              <CreativeBlob
                variant={perk.blobVariant}
                className={cn('absolute', perk.blobClassName)}
                accentClassName={perk.blobAccentClassName}
                delayMs={index * 700}
              />
              <div className="relative flex items-center justify-between gap-3">
                <span
                  className={cn(
                    'inline-flex rounded-full px-3.5 py-1 text-xs font-bold tracking-[0.14em] uppercase',
                    perk.tagClassName,
                  )}
                >
                  {perk.tag}
                </span>
                <span className="font-display text-2xl font-extrabold opacity-55">{perk.number}</span>
              </div>
              <div className="relative flex flex-col gap-2.5">
                <h3 className="font-display text-2xl leading-tight font-extrabold">{perk.title}</h3>
                <p className={cn('text-lg leading-relaxed text-pretty', perk.descClassName)}>{perk.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
