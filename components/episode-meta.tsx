import type { Episode } from '@/lib/content/types'
import { formatDate, formatDuration } from '@/lib/format'

type EpisodeMetaProps = {
  episode: Episode
  seriesTitle?: string
  categoryName?: string
}

export function EpisodeMeta({ episode, seriesTitle, categoryName }: EpisodeMetaProps) {
  const items = [
    seriesTitle,
    categoryName,
    formatDuration(episode.durationSeconds),
    formatDate(episode.publishedAt),
  ].filter((item): item is string => Boolean(item))

  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
      {items.map((item) => (
        <li key={item} className="inline-flex items-center gap-4 first:pl-0">
          {item}
        </li>
      ))}
    </ul>
  )
}
