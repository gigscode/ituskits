import { Play } from 'lucide-react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

type EpisodeThumbnailProps = {
  title: string
  src: string | null
  className?: string
  sizes?: string
  priority?: boolean
}

export function EpisodeThumbnail({
  title,
  src,
  className,
  sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw',
  priority = false,
}: EpisodeThumbnailProps) {
  return (
    <div className={cn('relative aspect-video overflow-hidden rounded-xl bg-primary shadow-sm', className)}>
      {src ? (
        <Image
          src={src}
          alt={`${title} thumbnail`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <div className="relative flex h-full flex-col justify-between bg-gradient-to-br from-primary via-primary to-primary-hover p-6 text-primary-foreground">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full bg-accent/30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 left-8 size-36 rounded-full bg-foreground/10"
          />
          <div className="relative flex items-center justify-between">
            <span className="font-display text-sm font-extrabold tracking-[0.2em]">ITU SKITS</span>
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full bg-foreground text-background shadow-sm"
            >
              <Play className="size-4 fill-current translate-x-0.5" />
            </span>
          </div>
          <span className="relative font-display text-2xl leading-tight font-extrabold text-balance sm:text-3xl">
            {title}
          </span>
        </div>
      )}
    </div>
  )
}
