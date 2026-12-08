import Link from 'next/link'
import { Artwork } from '@/components/artwork'
import { buttonVariants } from '@/components/ui/button'
import { getCharactersBySlugs } from '@/lib/content/queries'
import type { Series } from '@/lib/content/types'
import { seriesStatusLabels } from '@/lib/labels'
import { cn } from '@/lib/utils'

type SeriesCardProps = {
  series: Series
  episodeCount: number
}

const statusClassNames: Record<Series['status'], string> = {
  active: 'border-success bg-success/15',
  coming_soon: 'border-accent bg-accent/25',
  archived: 'border-muted-foreground/40 bg-muted',
}

export function SeriesCard({ series, episodeCount }: SeriesCardProps) {
  const characters = getCharactersBySlugs(series.characterSlugs)
  const canBrowse = series.status === 'active' && episodeCount > 0

  return (
    <article className="flex flex-col gap-5 rounded-lg border border-border bg-card p-5 sm:p-6">
      <Artwork
        src={series.coverPath}
        alt={`${series.title} series cover`}
        label={series.title}
        className="aspect-video"
      />
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">{series.title}</h2>
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold',
              statusClassNames[series.status],
            )}
          >
            {seriesStatusLabels[series.status]}
          </span>
        </div>
        <p className="text-lg leading-relaxed text-pretty text-foreground/85">{series.description}</p>
        {characters.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            Featuring{' '}
            {characters.map((character, index) => (
              <span key={character.slug}>
                {index > 0 ? ', ' : null}
                <Link
                  href={`/characters/${character.slug}`}
                  className="font-semibold text-foreground underline-offset-4 hover:underline"
                >
                  {character.name}
                </Link>
              </span>
            ))}
          </p>
        ) : null}
        <p className="text-sm text-muted-foreground">
          {episodeCount === 1 ? '1 published episode' : `${episodeCount} published episodes`}
        </p>
      </div>
      <div>
        {canBrowse ? (
          <Link href={`/episodes?series=${series.slug}`} className={buttonVariants({ variant: 'outline' })}>
            Browse episodes
          </Link>
        ) : (
          <p className="text-sm font-medium text-muted-foreground">
            {series.status === 'coming_soon' ? 'Not launched yet. No episodes are available.' : 'No episodes are available.'}
          </p>
        )}
      </div>
    </article>
  )
}
