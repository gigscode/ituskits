import type { Metadata } from 'next'
import { SectionHeading } from '@/components/section-heading'

export const metadata: Metadata = {
  title: 'Terms of use',
  description: 'The terms that apply when you watch, share or use the ITU SKITS website.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading as="h1" eyebrow="Legal" title="Terms of use" description="Last updated 8 December 2026." />
      <div className="flex flex-col gap-8 text-lg leading-[1.7] text-pretty text-foreground/85 sm:text-xl">
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Using the website</h2>
          <p>You can watch episodes, browse the site and share links for personal, non-commercial use.</p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Our content</h2>
          <p>
            The stories, characters, names, artwork and logo of ITU SKITS are owned by ITU SKITS. Do not copy,
            download, re-upload or modify them without written permission.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Third-party platforms</h2>
          <p>Videos may be played through third-party platforms. Their own terms apply to how you use them.</p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">No guarantees</h2>
          <p>We work to keep the site available and accurate, but we do not guarantee that it will always be uninterrupted.</p>
        </section>
      </div>
    </main>
  )
}
