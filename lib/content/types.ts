export type PublicationStatus = 'draft' | 'published' | 'archived'

export type SeriesStatus = 'active' | 'coming_soon' | 'archived'

export type Category = {
  slug: string
  name: string
  description: string
}

export type Character = {
  slug: string
  name: string
  role: string
  introduction: string | null
  personality: string | null
  universeRole: string | null
  artworkPath: string | null
  status: PublicationStatus
  featured: boolean
}

export type Series = {
  slug: string
  title: string
  description: string
  status: SeriesStatus
  coverPath: string | null
  characterSlugs: string[]
}

export type Episode = {
  slug: string
  title: string
  description: string
  seriesSlug: string
  categorySlug: string
  characterSlugs: string[]
  durationSeconds: number
  publishedAt: string
  status: PublicationStatus
  featured: boolean
  language: string
  videoUrl: string | null
  thumbnailPath: string | null
  seoTitle: string
  seoDescription: string
  shareCopy: string
}
