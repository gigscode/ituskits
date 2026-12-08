import type { Metadata } from 'next'
import { EmptyState } from '@/components/empty-state'
import { EpisodeCard } from '@/components/episode-card'
import { EpisodeFilters } from '@/components/episode-filters'
import { FeaturedEpisode } from '@/components/featured-episode'
import { PaginationNav } from '@/components/pagination-nav'
import { SectionHeading } from '@/components/section-heading'
import {
  filterEpisodes,
  getCategories,
  getCharacters,
  getFeaturedEpisode,
  getSeriesList,
} from '@/lib/content/queries'

const PAGE_SIZE = 12

type EpisodesPageProps = {
  searchParams: Promise<{
    q?: string
    series?: string
    category?: string
    character?: string
    page?: string
  }>
}

export const metadata: Metadata = {
  title: 'Episodes',
  description:
    'Watch original African animated stories from ITU SKITS: comedy, life lessons, faith and family, village stories and short animated stories in Nigerian Pidgin with English subtitles.',
  alternates: { canonical: '/episodes' },
}

export default async function EpisodesPage({ searchParams }: EpisodesPageProps) {
  const params = await searchParams
  const values = {
    query: params.q?.trim() ?? '',
    seriesSlug: params.series ?? '',
    categorySlug: params.category ?? '',
    characterSlug: params.character ?? '',
  }
  const hasFilters = Boolean(values.query || values.seriesSlug || values.categorySlug || values.characterSlug)

  const matching = filterEpisodes(values)
  const featured = hasFilters ? null : getFeaturedEpisode()
  const listed = featured ? matching.filter((episode) => episode.slug !== featured.slug) : matching

  const requestedPage = Number.parseInt(params.page ?? '1', 10)
  const totalPages = Math.max(1, Math.ceil(listed.length / PAGE_SIZE))
  const currentPage = Number.isFinite(requestedPage) ? Math.min(Math.max(requestedPage, 1), totalPages) : 1
  const pageEpisodes = listed.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const paginationQuery = Object.fromEntries(
    Object.entries({
      q: values.query,
      series: values.seriesSlug,
      category: values.categorySlug,
      character: values.characterSlug,
    }).filter(([, value]) => value !== ''),
  )

  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Episode library"
        title="Watch the stories"
        description="Browse every published ITU SKITS episode. Search by title, or filter by series, category and character."
      />

      {featured ? (
        <FeaturedEpisode episode={featured} eyebrow="Featured episode" headingId="featured-episode-heading" />
      ) : null}

      <EpisodeFilters
        values={values}
        seriesOptions={getSeriesList().map((item) => ({ value: item.slug, label: item.title }))}
        categoryOptions={getCategories().map((item) => ({ value: item.slug, label: item.name }))}
        characterOptions={getCharacters().map((item) => ({ value: item.slug, label: item.name }))}
      />

      <section aria-labelledby="episode-results-heading" className="flex flex-col gap-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="episode-results-heading" className="font-display text-2xl font-bold">
            {hasFilters ? 'Matching episodes' : 'All episodes'}
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {matching.length === 1 ? '1 episode' : `${matching.length} episodes`}
          </p>
        </div>

        {pageEpisodes.length > 0 ? (
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {pageEpisodes.map((episode) => (
              <li key={episode.slug}>
                <EpisodeCard episode={episode} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title={hasFilters ? 'No episodes match these filters' : 'No episodes are published yet'}
            description={
              hasFilters
                ? 'Try a different search or clear the filters to see the full library.'
                : 'New episodes will appear here once they are published.'
            }
          />
        )}

        <PaginationNav
          basePath="/episodes"
          currentPage={currentPage}
          totalPages={totalPages}
          query={paginationQuery}
        />
      </section>
    </main>
  )
}
