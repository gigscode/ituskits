import type { Metadata } from 'next'
import { CharacterCard } from '@/components/character-card'
import { SectionHeading } from '@/components/section-heading'
import { EmptyState } from '@/components/empty-state'
import { getCharacters } from '@/lib/content/queries'

export const metadata: Metadata = {
  title: 'Characters',
  description:
    'Meet Itu, Oche and the characters of ITU SKITS, an original African animated universe built around family, faith, relationships and everyday wahala.',
  alternates: { canonical: '/characters' },
}

export default function CharactersPage() {
  const characters = getCharacters()

  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="Character universe"
        title="Characters you won’t forget"
        description="Each character has a profile page with their role in the universe and the episodes they appear in."
      />
      {characters.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((character) => (
            <li key={character.slug}>
              <CharacterCard character={character} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No characters yet" description="Character profiles will appear here once they are published." />
      )}
    </main>
  )
}
