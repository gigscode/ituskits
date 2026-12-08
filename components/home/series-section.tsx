import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { getEpisodesForSeries } from '@/lib/content/queries'
import type { Series } from '@/lib/content/types'
import { seriesStatusLabels } from '@/lib/labels'

export function SeriesSection({ series }: { series: Series[] }) {
  return (
    <section aria-labelledby="series-heading" className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20">
      <SectionHeading
        id="series-heading"
        eyebrow="Explore our series"
        title="Recurring story collections"
        description="Each series gathers stories that share characters, a setting or a theme. Planned series stay labelled until their first episode is published."
      />
      <ul className="divide-y divide-border border-y border-border">
        {series.map((item) => {
          const episodeCount = getEpisodesForSeries(item.slug).length
          const canBrowse = item.status === 'active' && episodeCount > 0
          return (
            <li key={item.slug} className="flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-1">
                <h3 className="font-display text-xl font-bold">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
              <div className="flex items-center gap-4 sm:shrink-0">
                <span className="rounded-full border border-input px-3 py-1 text-sm font-semibold">
                  {seriesStatusLabels[item.status]}
                </span>
                {canBrowse ? (
                  <Link
                    href={`/episodes?series=${item.slug}`}
                    className="text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm"
                  >
                    Browse episodes
                  </Link>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
