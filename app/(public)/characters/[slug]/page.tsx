import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Artwork } from '@/components/artwork'
import { SectionHeading } from '@/components/section-heading'
import { SocialLinks } from '@/components/social-links'
import { getCharacterBySlug, getCharacters } from '@/lib/content/queries'

type CharacterPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getCharacters().map((character) => ({ slug: character.slug }))
}

export async function generateMetadata({ params }: CharacterPageProps): Promise<Metadata> {
  const { slug } = await params
  const character = getCharacterBySlug(slug)
  if (!character) return { title: 'Character not found' }

  const description = `${character.name}, ${character.role.toLowerCase()}. Watch ${character.name} on ITU SKITS.`
  return {
    title: character.name,
    description,
    alternates: { canonical: `/characters/${character.slug}` },
    openGraph: { title: character.name, description, url: `/characters/${character.slug}` },
  }
}

export default async function CharacterPage({ params }: CharacterPageProps) {
  const { slug } = await params
  const character = getCharacterBySlug(slug)
  if (!character) notFound()

  const profileDetails = [
    { label: 'Introduction', value: character.introduction },
    { label: 'Personality', value: character.personality },
    { label: 'Role in the universe', value: character.universeRole },
  ]
  const hasProfile = profileDetails.some((detail) => detail.value)

  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-14 px-4 py-12 sm:px-6 sm:py-16">
      <nav aria-label="Breadcrumb">
        <Link href="/characters" className="text-sm font-semibold hover:underline">
          Back to all characters
        </Link>
      </nav>

      <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:items-start">
        <Artwork
          src={character.artworkPath}
          alt={`${character.name} character artwork`}
          label={character.name}
          priority
          sizes="(min-width: 768px) 40vw, 100vw"
          className="aspect-[4/5]"
        />
        <div className="flex flex-col gap-6">
          <SectionHeading as="h1" title={character.name} description={character.role} />
          {hasProfile ? (
            <dl className="flex flex-col gap-5">
              {profileDetails
                .filter((detail) => detail.value)
                .map((detail) => (
                  <div key={detail.label} className="flex flex-col gap-1">
                    <dt className="text-sm font-semibold tracking-wider uppercase">{detail.label}</dt>
                    <dd className="text-xl leading-[1.7] text-pretty text-foreground/85">{detail.value}</dd>
                  </div>
                ))}
            </dl>
          ) : (
            <p className="text-xl leading-[1.7] text-pretty text-foreground/85">
              The full profile for {character.name} is being prepared. Watch {character.name} in action on our
              official channels below.
            </p>
          )}
          <div className="flex flex-col gap-3 pt-2">
            <p className="text-sm font-semibold tracking-wider uppercase">Watch now</p>
            <SocialLinks />
          </div>
        </div>
      </div>
    </main>
  )
}
