import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EpisodeCard } from '@/components/episode-card'
import { EpisodeMeta } from '@/components/episode-meta'
import { JsonLd } from '@/components/json-ld'
import { SectionHeading } from '@/components/section-heading'
import { SharePanel } from '@/components/share-panel'
import { VideoPlayer } from '@/components/video-player'
import {
  getAdjacentEpisodes,
  getCategoryBySlug,
  getCharactersBySlugs,
  getEpisodeBySlug,
  getPublishedEpisodes,
  getRelatedEpisodes,
  getSeriesBySlug,
} from '@/lib/content/queries'
import { formatDuration, formatIsoDuration } from '@/lib/format'
import { absoluteUrl, siteConfig } from '@/lib/site-config'
import { formatDate } from '@/lib/format'

type EpisodePageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getPublishedEpisodes().map((episode) => ({ slug: episode.slug }))
}

export async function generateMetadata({ params }: EpisodePageProps): Promise<Metadata> {
  const { slug } = await params
  const episode = getEpisodeBySlug(slug)
  if (!episode) return { title: 'Episode not found' }

  const path = `/episodes/${episode.slug}`
  return {
    title: episode.seoTitle,
    description: episode.seoDescription,
    alternates: { canonical: path },
    openGraph: {
      type: 'video.other',
      title: episode.seoTitle,
      description: episode.seoDescription,
      url: path,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
    },
    twitter: {
      card: 'summary_large_image',
      title: episode.seoTitle,
      description: episode.seoDescription,
    },
  }
}

export default async function EpisodePage({ params }: EpisodePageProps) {
  const { slug } = await params
  const episode = getEpisodeBySlug(slug)
  if (!episode) notFound()

  const series = getSeriesBySlug(episode.seriesSlug)
  const category = getCategoryBySlug(episode.categorySlug)
  const characters = getCharactersBySlugs(episode.characterSlugs)
  const { previous, next } = getAdjacentEpisodes(episode.slug)
  const related = getRelatedEpisodes(episode)
  const canonicalUrl = absoluteUrl(`/episodes/${episode.slug}`)
  const durationLabel = formatDuration(episode.durationSeconds)

  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <li>
            <Link href="/episodes" className="font-semibold text-foreground hover:underline">
              Episodes
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{episode.title}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div className="flex flex-col gap-6">
          <VideoPlayer
            title={episode.title}
            videoUrl={episode.videoUrl}
            thumbnailPath={episode.thumbnailPath}
            durationLabel={durationLabel}
          />
          <SectionHeading as="h1" title={episode.title} className="max-w-none" />
          <EpisodeMeta episode={episode} seriesTitle={series?.title} categoryName={category?.name} />
          <p className="text-lg leading-relaxed text-pretty text-foreground/85">{episode.description}</p>
          <p className="text-sm text-muted-foreground">Language: {episode.language}</p>
        </div>

        <aside aria-label="Episode details" className="flex flex-col gap-8">
          <section aria-labelledby="episode-characters-heading" className="flex flex-col gap-3">
            <h2 id="episode-characters-heading" className="font-display text-xl font-bold">
              Characters in this episode
            </h2>
            {characters.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {characters.map((character) => (
                  <li key={character.slug}>
                    <Link
                      href={`/characters/${character.slug}`}
                      className="inline-flex items-center rounded-full border border-input bg-card px-4 py-2 text-sm font-semibold hover:border-primary"
                    >
                      {character.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">Character details will appear here.</p>
            )}
            {series ? (
              <p className="text-sm text-muted-foreground">
                Series:{' '}
                <Link href={`/episodes?series=${series.slug}`} className="font-semibold text-foreground underline-offset-4 hover:underline">
                  {series.title}
                </Link>
              </p>
            ) : null}
          </section>

          <section aria-labelledby="share-heading" className="flex flex-col gap-3">
            <h2 id="share-heading" className="font-display text-xl font-bold">
              Share this episode
            </h2>
            <SharePanel
              url={canonicalUrl}
              title={episode.title}
              shareText={`Watch “${episode.title}” on ITU SKITS`}
            />
          </section>

          <section aria-labelledby="follow-heading" className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
            <h2 id="follow-heading" className="font-display text-xl font-bold">
              Follow the story
            </h2>
            <p className="text-muted-foreground">Get notified when the next episode is published.</p>
            <Link href="/community" className="w-fit font-semibold underline-offset-4 hover:underline">
              Get episode updates
            </Link>
          </section>
        </aside>
      </div>

      <nav aria-label="Episode navigation" className="grid gap-4 sm:grid-cols-2">
        {previous ? (
          <Link href={`/episodes/${previous.slug}`} className="flex flex-col gap-1 rounded-lg border border-border bg-card p-5 hover:border-primary">
            <span className="text-sm text-muted-foreground">Previous episode</span>
            <span className="font-display text-lg font-bold">{previous.title}</span>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}
        {next ? (
          <Link href={`/episodes/${next.slug}`} className="flex flex-col gap-1 rounded-lg border border-border bg-card p-5 text-left hover:border-primary sm:text-right">
            <span className="text-sm text-muted-foreground">Next episode</span>
            <span className="font-display text-lg font-bold">{next.title}</span>
          </Link>
        ) : null}
      </nav>

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="flex flex-col gap-8">
          <SectionHeading as="h2" id="related-heading" title="More episodes" />
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <EpisodeCard episode={item} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'VideoObject',
          name: episode.title,
          description: episode.seoDescription,
          thumbnailUrl: absoluteUrl('/opengraph-image'),
          uploadDate: episode.publishedAt,
          duration: formatIsoDuration(episode.durationSeconds),
          inLanguage: 'en',
          url: canonicalUrl,
          ...(episode.videoUrl ? { contentUrl: episode.videoUrl, embedUrl: episode.videoUrl } : {}),
          ...(series ? { partOfSeries: { '@type': 'CreativeWorkSeries', name: series.title } } : {}),
        }}
      />
    </main>
  )
}
