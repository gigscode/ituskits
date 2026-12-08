import type { Metadata } from 'next'
import { SectionHeading } from '@/components/section-heading'
import { SeriesCard } from '@/components/series-card'
import { getEpisodesForSeries, getSeriesList } from '@/lib/content/queries'

export const metadata: Metadata = {
  title: 'Series',
  description:
    'Recurring animated series from ITU SKITS, including Itu & Oche and planned collections such as Church Wahala and Village Wahala.',
  alternates: { canonical: '/series' },
}

export default function SeriesPage() {
  const seriesList = getSeriesList()

  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Series library"
        title="Recurring story collections"
        description="Each series gathers episodes that share characters, a setting or a theme. Planned series are labelled until their first episode is published."
      />
      <ul className="grid gap-6 md:grid-cols-2">
        {seriesList.map((item) => (
          <li key={item.slug}>
            <SeriesCard series={item} episodeCount={getEpisodesForSeries(item.slug).length} />
          </li>
        ))}
      </ul>
    </main>
  )
}
