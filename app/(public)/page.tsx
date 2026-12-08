import type { Metadata } from 'next'
import { CommunityPanel } from '@/components/community-panel'
import { FeaturedEpisode } from '@/components/featured-episode'
import { JsonLd } from '@/components/json-ld'
import { CharactersSection } from '@/components/home/characters-section'
import { ExploreStoriesSection } from '@/components/home/explore-stories-section'
import { HeroSection } from '@/components/home/hero-section'
import { PartnershipCallout } from '@/components/home/partnership-callout'
import { SeriesSection } from '@/components/home/series-section'
import { WhySection } from '@/components/home/why-section'
import {
  getCategories,
  getCharacters,
  getFeaturedEpisode,
  getPublishedEpisodes,
  getSeriesList,
} from '@/lib/content/queries'
import { absoluteUrl, siteConfig } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Original African animated stories',
  description: siteConfig.description,
  alternates: { canonical: '/' },
}

export default function HomePage() {
  const featuredEpisode = getFeaturedEpisode()

  return (
    <main id="main" className="flex flex-col">
      <HeroSection featuredEpisodeHref={featuredEpisode ? `/episodes/${featuredEpisode.slug}` : '/episodes'} />
      {featuredEpisode ? (
        <FeaturedEpisode episode={featuredEpisode} eyebrow="Latest episode" headingId="latest-episode-heading" />
      ) : null}
      <ExploreStoriesSection categories={getCategories()} episodes={getPublishedEpisodes().slice(0, 3)} />
      <CharactersSection characters={getCharacters()} />
      <SeriesSection series={getSeriesList()} />
      <WhySection />
      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <CommunityPanel
          headingId="community-heading"
          eyebrow="Join the community"
          title="Don’t miss the next episode."
          description="Get new stories, special releases and updates from the ITU SKITS universe."
        />
      </section>
      <PartnershipCallout />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: siteConfig.name,
          url: absoluteUrl('/'),
          description: siteConfig.description,
          sameAs: Object.values(siteConfig.social).filter((link) => link !== ''),
        }}
      />
    </main>
  )
}
