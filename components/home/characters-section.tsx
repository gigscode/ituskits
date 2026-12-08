import { CharacterCard } from '@/components/character-card'
import { SectionHeading } from '@/components/section-heading'
import type { Character } from '@/lib/content/types'

export function CharactersSection({ characters }: { characters: Character[] }) {
  return (
    <section aria-labelledby="characters-heading" className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20">
      <SectionHeading
        id="characters-heading"
        eyebrow="The universe"
        title="Meet the characters"
        description="Every story lives inside one growing world. Explore the personalities behind ITU SKITS and the moments that shape them."
      />
      <ul className="grid gap-6 sm:grid-cols-2">
        {characters.map((character) => (
          <li key={character.slug}>
            <CharacterCard character={character} />
          </li>
        ))}
      </ul>
    </section>
  )
}
