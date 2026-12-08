import { CharacterCard } from '@/components/character-card'
import { SectionHeading } from '@/components/section-heading'
import type { Character } from '@/lib/content/types'

export function CharactersSection({ characters }: { characters: Character[] }) {
  return (
    <section aria-labelledby="characters-heading" className="border-y border-border bg-card/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20">
        <SectionHeading
          id="characters-heading"
          eyebrow="Meet the characters"
          title="The people behind the laughter"
          description="Every story starts with the characters. Get to know the people who bring ITU SKITS to life."
        />
        <ul className="grid gap-6 sm:grid-cols-2">
          {characters.map((character) => (
            <li key={character.slug}>
              <CharacterCard character={character} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
