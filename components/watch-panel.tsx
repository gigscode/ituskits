import { Play } from 'lucide-react'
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
      className="flex flex-col gap-6 overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6"
    >
      <EpisodeThumbnail
        title={title}
        src={thumbnailPath}
        className="w-full"
        sizes="(min-width: 1024px) 60vw, 100vw"
        priority
      />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="watch-heading" className="font-display text-2xl font-bold">
              Watch this episode
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Runtime {durationLabel}. Watch on any of our official channels below.
            </p>
          </div>
          {watchUrl ? (
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: 'lg' }), 'h-12 gap-2 px-6 text-base')}
            >
              <Play className="size-4 fill-current" aria-hidden="true" />
              Watch now
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
        <SocialLinks variant="spotlight" />
      </div>
    </section>
  )
}
