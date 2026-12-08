import type { Metadata } from 'next'
import { CommunityPanel } from '@/components/community-panel'
import { PlatformFeeds } from '@/components/platform-feeds'
import { EpisodeCard } from '@/components/episode-card'
import { SectionHeading } from '@/components/section-heading'
import { getPublishedEpisodes } from '@/lib/content/queries'

export const metadata: Metadata = {
  title: 'Community',
  description:
    'Subscribe for new ITU SKITS stories, special releases and updates, and follow the stories on social media and WhatsApp.',
  alternates: { canonical: '/community' },
}

export default function CommunityPage() {
  const latestEpisodes = getPublishedEpisodes().slice(0, 3)

  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 py-12 sm:px-6 sm:py-16">
      <CommunityPanel
        headingId="community-page-heading"
        eyebrow="Community"
        title="Don’t miss the next episode."
        description="Get new stories, special releases and updates from the ITU SKITS universe. No account needed."
      />

      <PlatformFeeds />

      {latestEpisodes.length > 0 ? (
        <section aria-labelledby="community-episodes-heading" className="flex flex-col gap-8">
          <SectionHeading as="h2" id="community-episodes-heading" eyebrow="Watch now" title="Latest episodes" />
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
