import Link from 'next/link'
import { EpisodeCard } from '@/components/episode-card'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import type { Category, Episode } from '@/lib/content/types'

type ExploreStoriesSectionProps = {
  categories: Category[]
  episodes: Episode[]
}

export function ExploreStoriesSection({ categories, episodes }: ExploreStoriesSectionProps) {
  return (
    <section aria-labelledby="explore-stories-heading" className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20">
      <div className="flex flex-col gap-6">
        <SectionHeading id="explore-stories-heading" eyebrow="Explore the stories" title="Pick a mood, then press play" />
        <ul className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/episodes?category=${category.slug}`}
                className="inline-flex items-center rounded-full border border-input bg-card px-4 py-2 text-sm font-semibold transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {episodes.length > 0 ? (
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {episodes.map((episode) => (
            <li key={episode.slug}>
              <EpisodeCard episode={episode} />
            </li>
          ))}
        </ul>
      ) : null}

      <div>
        <Link href="/episodes" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          See all episodes
        </Link>
      </div>
    </section>
  )
}
