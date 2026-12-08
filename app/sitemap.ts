import type { MetadataRoute } from 'next'
import { getCharacters, getPublishedEpisodes } from '@/lib/content/queries'
import { absoluteUrl } from '@/lib/site-config'

const staticPaths = ['/', '/episodes', '/characters', '/series', '/about', '/community', '/shop', '/partnerships', '/contact', '/privacy', '/terms']

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticPaths.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: 'weekly' as const,
      priority: path === '/' ? 1 : 0.7,
    })),
    ...getPublishedEpisodes().map((episode) => ({
      url: absoluteUrl(`/episodes/${episode.slug}`),
      lastModified: new Date(`${episode.publishedAt}T00:00:00Z`),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...getCharacters().map((character) => ({
      url: absoluteUrl(`/characters/${character.slug}`),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
