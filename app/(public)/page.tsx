import type { Metadata } from 'next'
import { CommunityPanel } from '@/components/community-panel'
import { FeaturedEpisode } from '@/components/featured-episode'
import { CharactersSection } from '@/components/home/characters-section'
import { PartnershipCallout } from '@/components/home/partnership-callout'
import { SeriesSection } from '@/components/home/series-section'
import { ShopSection } from '@/components/home/shop-section'
import { WhySection } from '@/components/home/why-section'
import { JsonLd } from '@/components/json-ld'
import { PlatformFeeds } from '@/components/platform-feeds'
import { HeroSection } from '@/components/home/hero-section'
import {
  getCharacters,
  getFeaturedEpisode,
  getSeriesList,
} from '@/lib/content/queries'
import { absoluteUrl, siteConfig } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Animated wisdom hacks for real life',
  description: siteConfig.description,
  alternates: { canonical: '/' },
}

export default function HomePage() {
  const featuredEpisode = getFeaturedEpisode()

  return (
    <main id="main" className="flex flex-col">
      <HeroSection featuredEpisodeHref={featuredEpisode ? `/episodes/${featuredEpisode.slug}` : '/episodes'} />
      <PlatformFeeds />
      {featuredEpisode ? (
        <FeaturedEpisode episode={featuredEpisode} eyebrow="Featured story" headingId="latest-episode-heading" />
      ) : null}
      <ShopSection />
      <CharactersSection characters={getCharacters()} />
      <SeriesSection series={getSeriesList()} />
      <WhySection />
      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <CommunityPanel
          headingId="community-heading"
          eyebrow="Direct community"
          title="Get new stories and guides first."
          description="Join our direct list for new episode drops, free animation resources, and early access to training and merch without relying on social feeds."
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
