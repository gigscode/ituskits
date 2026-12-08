import { EpisodeThumbnail } from '@/components/episode-thumbnail'
import { SocialLinks } from '@/components/social-links'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type WatchPanelProps = {
  title: string
  watchUrl: string | null
  thumbnailPath: string | null
  durationLabel: string
}

// Episodes are watched on the owner's social platforms. The site links out to them rather than hosting video.
export function WatchPanel({ title, watchUrl, thumbnailPath, durationLabel }: WatchPanelProps) {
  return (
    <section
      aria-labelledby="watch-heading"
      className="flex flex-col gap-6 rounded-lg border border-border bg-card p-5 sm:p-6 md:flex-row md:items-center"
    >
      <EpisodeThumbnail title={title} src={thumbnailPath} className="w-full shrink-0 md:w-72" priority />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="watch-heading" className="font-display text-xl font-bold">
            Watch this episode
          </h2>
          <p className="text-sm text-muted-foreground">Runtime {durationLabel}. Follow the stories on the platforms below.</p>
        </div>
        {watchUrl ? (
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ size: 'lg' }), 'w-fit')}
          >
            Watch now
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
        <SocialLinks />
      </div>
    </section>
  )
}
