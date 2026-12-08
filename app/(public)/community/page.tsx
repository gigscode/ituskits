import type { Metadata } from 'next'
import { CommunityPanel } from '@/components/community-panel'
import { EpisodeCard } from '@/components/episode-card'
import { SectionHeading } from '@/components/section-heading'
import { getPublishedEpisodes } from '@/lib/content/queries'

export const metadata: Metadata = {
  title: 'Community',
  description:
    'Join the ITU SKITS direct community for new story drops, free animation guides, early training access, and exclusive updates.',
  alternates: { canonical: '/community' },
}

const perks = [
  {
    title: 'Early story drops',
    description: 'Be the first to know when a new Itu & Oche episode or brand-new series goes live.',
  },
  {
    title: 'Free creator resources',
    description: 'Receive starter PDFs, behind-the-scenes story notes, and animation tips directly.',
  },
  {
    title: 'Launch access',
    description: 'Get first dibs when new ebooks, video training cohorts, and limited merch drop.',
  },
]

export default function CommunityPage() {
  const latestEpisodes = getPublishedEpisodes().slice(0, 3)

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
          {perks.map((perk) => (
            <li key={perk.title} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 sm:p-8">
              <h3 className="font-display text-2xl font-bold">{perk.title}</h3>
              <p className="text-lg leading-relaxed text-pretty text-foreground/85">{perk.description}</p>
            </li>
          ))}
        </ul>
      </section>

      {latestEpisodes.length > 0 ? (
        <section aria-labelledby="community-episodes-heading" className="flex flex-col gap-8">
          <SectionHeading as="h2" id="community-episodes-heading" eyebrow="Story archive" title="Featured episodes" />
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {latestEpisodes.map((episode) => (
              <li key={episode.slug}>
                <EpisodeCard episode={episode} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  )
}
