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
    <div className={cn('relative aspect-video overflow-hidden rounded-lg bg-primary', className)}>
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
        <div className="flex h-full flex-col justify-between p-5 text-primary-foreground">
          <span className="font-display text-sm font-bold tracking-[0.2em]">ITU SKITS</span>
          <span className="font-display text-2xl leading-tight font-bold text-balance sm:text-3xl">
            {title}
          </span>
        </div>
      )}
    </div>
  )
}
