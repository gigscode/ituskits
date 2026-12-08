import type { Metadata } from 'next'
import { CommunityPanel } from '@/components/community-panel'
import { HeroSection } from '@/components/home/hero-section'
import { PartnershipCallout } from '@/components/home/partnership-callout'
import { ShopSection } from '@/components/home/shop-section'
import { WhySection } from '@/components/home/why-section'
import { JsonLd } from '@/components/json-ld'
import { PlatformFeeds } from '@/components/platform-feeds'
import { absoluteUrl, siteConfig } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Animated wisdom hacks for real life',
  description: siteConfig.description,
  alternates: { canonical: '/' },
}

export default function HomePage() {
  return (
    <main id="main" className="flex flex-col">
      <HeroSection />
      <PlatformFeeds />
      <ShopSection />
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
