import Link from 'next/link'
import { EpisodeThumbnail } from '@/components/episode-thumbnail'
import { getSeriesBySlug } from '@/lib/content/queries'
import type { Episode } from '@/lib/content/types'
import { formatDate, formatDuration } from '@/lib/format'

type EpisodeCardProps = {
  episode: Episode
  priority?: boolean
}

export function EpisodeCard({ episode, priority = false }: EpisodeCardProps) {
  const series = getSeriesBySlug(episode.seriesSlug)
  const href = `/episodes/${episode.slug}`

  return (
    <article className="group flex flex-col gap-4">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
        <EpisodeThumbnail
          title={episode.title}
          src={episode.thumbnailPath}
          priority={priority}
          className="transition-transform duration-500 group-hover:-translate-y-1"
        />
      </Link>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          {[series?.title, formatDuration(episode.durationSeconds), formatDate(episode.publishedAt)]
            .filter(Boolean)
            .join(' · ')}
        </p>
        <h3 className="font-display text-xl leading-snug font-bold text-balance">
          <Link
            href={href}
            className="rounded-sm transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {episode.title}
          </Link>
        </h3>
      </div>
    </article>
  )
}
