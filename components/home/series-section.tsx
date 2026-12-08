import { SeriesCard } from '@/components/series-card'
import { SectionHeading } from '@/components/section-heading'
import { getEpisodesForSeries } from '@/lib/content/queries'
import type { Series } from '@/lib/content/types'

export function SeriesSection({ series }: { series: Series[] }) {
  return (
    <section aria-labelledby="series-heading" className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20">
      <SectionHeading
        id="series-heading"
        eyebrow="Explore our series"
        title="Recurring story collections"
        description="Each series gathers stories that share characters, a setting or a theme. Planned series stay labelled until their first episode is published."
      />
      <ul className="grid gap-6 md:grid-cols-2">
        {series.map((item) => (
          <li key={item.slug}>
            <SeriesCard series={item} episodeCount={getEpisodesForSeries(item.slug).length} />
          </li>
        ))}
      </ul>
    </section>
  )
}
