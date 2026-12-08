import Image from 'next/image'
import { cn } from '@/lib/utils'

type ArtworkProps = {
  src: string | null
  alt: string
  label: string
  className?: string
  sizes?: string
  priority?: boolean
}

// Renders uploaded artwork when a path is set; otherwise a clearly labelled placeholder that never shows a stand-in character.
export function Artwork({
  src,
  alt,
  label,
  className,
  sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw',
  priority = false,
}: ArtworkProps) {
  if (src) {
    return (
      <div className={cn('relative overflow-hidden rounded-md bg-card', className)}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label={`${label} artwork coming soon`}
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-muted-foreground/60 bg-card p-6 text-center',
        className,
      )}
    >
      <span className="font-display text-3xl font-bold">{label}</span>
      <span className="text-sm text-muted-foreground">Artwork coming soon</span>
    </div>
  )
}
