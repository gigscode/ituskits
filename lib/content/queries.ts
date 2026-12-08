import { categories, characters, episodes, series } from './seed'
import type { Category, Character, Episode, Series } from './types'

// Public reads go through these functions so the seed data can later be replaced by a database query without touching pages.

function isLive(episode: Episode, now: Date): boolean {
  return episode.status === 'published' && new Date(`${episode.publishedAt}T00:00:00Z`) <= now
}

export function getPublishedEpisodes(): Episode[] {
  const now = new Date()
  return episodes
    .filter((episode) => isLive(episode, now))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export function getEpisodeBySlug(slug: string): Episode | null {
  return getPublishedEpisodes().find((episode) => episode.slug === slug) ?? null
}

export function getFeaturedEpisode(): Episode | null {
  const published = getPublishedEpisodes()
  return published.find((episode) => episode.featured) ?? published[0] ?? null
}

// Episodes are listed newest first, so "previous" is the older neighbour and "next" the newer one.
export function getAdjacentEpisodes(slug: string): {
  previous: Episode | null
  next: Episode | null
} {
  const published = getPublishedEpisodes()
  const index = published.findIndex((episode) => episode.slug === slug)
  if (index === -1) return { previous: null, next: null }
  return {
    previous: published[index + 1] ?? null,
    next: published[index - 1] ?? null,
  }
}

export function getRelatedEpisodes(episode: Episode, limit = 3): Episode[] {
  return getPublishedEpisodes()
    .filter(
      (candidate) =>
        candidate.slug !== episode.slug &&
        (candidate.seriesSlug === episode.seriesSlug ||
          candidate.categorySlug === episode.categorySlug),
    )
    .slice(0, limit)
}

export type EpisodeFilters = {
  query: string
  seriesSlug: string
  categorySlug: string
  characterSlug: string
}

export function filterEpisodes(filters: EpisodeFilters): Episode[] {
  const query = filters.query.toLowerCase()
  return getPublishedEpisodes().filter(
    (episode) =>
      (!query || episode.title.toLowerCase().includes(query)) &&
      (!filters.seriesSlug || episode.seriesSlug === filters.seriesSlug) &&
      (!filters.categorySlug || episode.categorySlug === filters.categorySlug) &&
      (!filters.characterSlug || episode.characterSlugs.includes(filters.characterSlug)),
  )
}

export function getEpisodesForCharacter(characterSlug: string): Episode[] {
  return getPublishedEpisodes().filter((episode) =>
    episode.characterSlugs.includes(characterSlug),
  )
}

export function getEpisodesForSeries(seriesSlug: string): Episode[] {
  return getPublishedEpisodes().filter((episode) => episode.seriesSlug === seriesSlug)
}

export function getCharacters(): Character[] {
  return characters.filter((character) => character.status === 'published')
}

export function getCharacterBySlug(slug: string): Character | null {
  return getCharacters().find((character) => character.slug === slug) ?? null
}

export function getCharactersBySlugs(slugs: string[]): Character[] {
  return slugs
    .map((slug) => getCharacterBySlug(slug))
    .filter((character): character is Character => character !== null)
}

export function getSeriesList(): Series[] {
  return series
}

export function getSeriesBySlug(slug: string): Series | null {
  return series.find((item) => item.slug === slug) ?? null
}

export function getCategories(): Category[] {
  return categories
}

export function getCategoryBySlug(slug: string): Category | null {
  return categories.find((category) => category.slug === slug) ?? null
}
