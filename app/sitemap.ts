import type { MetadataRoute } from 'next'
import { getCharacters } from '@/lib/content/queries'
import { absoluteUrl } from '@/lib/site-config'

const staticPaths = [
  '/',
  '/ai-animation',
  '/ask',
  '/characters',
  '/about',
  '/community',
  '/shop',
  '/partnerships',
  '/contact',
  '/privacy',
  '/terms',
  '/refund-policy',
]

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...staticPaths.map((path) => ({
      url: absoluteUrl(path),
      changeFrequency: 'weekly' as const,
      priority: path === '/' ? 1 : 0.7,
    })),
    ...getCharacters().map((character) => ({
      url: absoluteUrl(`/characters/${character.slug}`),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
