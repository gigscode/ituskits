import Link from 'next/link'
import { Artwork } from '@/components/artwork'
import type { Character } from '@/lib/content/types'

export function CharacterCard({ character }: { character: Character }) {
  const href = `/characters/${character.slug}`

  return (
    <article className="group flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:p-5">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
        <Artwork
          src={character.artworkPath}
          alt={`${character.name} character artwork`}
          label={character.name}
          className="aspect-[4/5] transition-transform duration-500 group-hover:-translate-y-1"
        />
      </Link>
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-2xl font-bold">
          <Link
            href={href}
            className="rounded-sm transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {character.name}
          </Link>
        </h3>
        <p className="text-lg leading-relaxed text-muted-foreground">{character.role}</p>
      </div>
    </article>
  )
}
