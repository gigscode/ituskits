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

// Renders uploaded artwork when a path is set; otherwise a rich visual poster frame that never shows a stand-in character.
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
      <div className={cn('relative overflow-hidden rounded-xl bg-card shadow-sm', className)}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label={`${label} artwork coming soon`}
      className={cn(
        'relative flex flex-col items-center justify-between overflow-hidden rounded-xl border border-border bg-gradient-to-br from-secondary via-card to-accent/25 p-6 text-center shadow-sm',
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-primary/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-10 size-40 rounded-full bg-accent/25"
      />

      <div className="relative flex w-full items-center justify-between text-xs font-bold tracking-[0.2em] text-foreground/60 uppercase">
        <span>ITU SKITS</span>
        <span className="size-2.5 rounded-full bg-primary" aria-hidden="true" />
      </div>

      <div className="relative flex flex-col items-center gap-3">
        <div
          aria-hidden="true"
          className="flex size-16 items-center justify-center rounded-2xl border-2 border-foreground/15 bg-card/80 shadow-xs"
        >
          <span className="font-display text-2xl font-extrabold text-primary">{label.slice(0, 1)}</span>
        </div>
        <span className="font-display text-3xl font-extrabold tracking-tight text-foreground">{label}</span>
      </div>

      <span className="relative rounded-full border border-foreground/15 bg-card/90 px-3.5 py-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Artwork coming soon
      </span>
    </div>
  )
}
