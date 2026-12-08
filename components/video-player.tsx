type VideoPlayerProps = {
  title: string
  videoUrl: string | null
  thumbnailPath: string | null
  durationLabel: string
}

function getYouTubeVideoId(rawUrl: string): string | null {
  let url: URL
  try {
    url = new URL(rawUrl)
  } catch {
    return null
  }

  const host = url.hostname.replace(/^www\./, '')
  let id: string | null = null
  if (host === 'youtu.be') {
    id = url.pathname.slice(1)
  } else if (host === 'youtube.com' || host === 'm.youtube.com') {
    id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/embed\/([\w-]+)/)?.[1] ?? null
  }

  return id && /^[\w-]+$/.test(id) ? id : null
}

// Only a valid video link renders a player. Without one, the episode shows a clear "not linked yet" state instead of a fake player.
export function VideoPlayer({ title, videoUrl, thumbnailPath, durationLabel }: VideoPlayerProps) {
  const youTubeId = videoUrl ? getYouTubeVideoId(videoUrl) : null

  if (youTubeId) {
    return (
      <div className="aspect-video overflow-hidden rounded-lg bg-foreground">
        <iframe
          className="size-full"
          src={`https://www.youtube-nocookie.com/embed/${youTubeId}`}
          title={`${title} video`}
          loading="lazy"
          allow="accelerometer; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    )
  }

  if (videoUrl) {
    return (
      <video
        className="aspect-video w-full rounded-lg bg-foreground"
        src={videoUrl}
        poster={thumbnailPath ?? undefined}
        controls
        preload="metadata"
        playsInline
        aria-label={`${title} video`}
      />
    )
  }

  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-muted-foreground/60 bg-card p-6 text-center">
      <p className="font-display text-xl font-bold">Video not linked yet</p>
      <p className="text-sm text-muted-foreground">
        Runtime {durationLabel}. The episode will play here once its video link is added.
      </p>
    </div>
  )
}
