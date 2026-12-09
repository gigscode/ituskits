import type { Category, Character, Episode, Series } from './types'

export const categories: Category[] = [
  {
    slug: 'comedy',
    name: 'Comedy',
    description: 'Everyday situations that are funny because they are true.',
  },
  {
    slug: 'life-lessons',
    name: 'Life Lessons',
    description: 'Stories that leave you with something to think about.',
  },
  {
    slug: 'faith-and-family',
    name: 'Faith and Family',
    description: 'Stories about home, faith and the people we answer to.',
  },
  {
    slug: 'village-stories',
    name: 'Village Stories',
    description: 'Life in the village, told with warmth and humour.',
  },
  {
    slug: 'short-animated-stories',
    name: 'Short Animated Stories',
    description: 'Quick stories, made to be watched in one sitting.',
  },
]

// Profile copy is intentionally empty until the owner approves biographies and designs.
export const characters: Character[] = [
  {
    slug: 'itu',
    name: 'Itu',
    role: 'Original character in the ITU SKITS universe',
    introduction: null,
    personality: null,
    universeRole: null,
    artworkPath: '/itu.jpeg',
    status: 'published',
    featured: true,
  },
  {
    slug: 'oche',
    name: 'Oche',
    role: 'Original character in the ITU SKITS universe',
    introduction: null,
    personality: null,
    universeRole: null,
    artworkPath: '/oche.jpeg',
    status: 'published',
    featured: true,
  },
]

export const series: Series[] = [
  {
    slug: 'itu-and-oche',
    title: 'Itu & Oche',
    description: 'Stories featuring the characters Itu and Oche, about family and the friendships that hold them together.',
    status: 'active',
    coverPath: null,
    characterSlugs: ['itu', 'oche'],
  },
  {
    slug: 'church-wahala',
    title: 'Church Wahala',
    description: 'A planned series. No episodes have been published yet.',
    status: 'coming_soon',
    coverPath: null,
    characterSlugs: [],
  },
  {
    slug: 'village-wahala',
    title: 'Village Wahala',
    description: 'A planned series. No episodes have been published yet.',
    status: 'coming_soon',
    coverPath: null,
    characterSlugs: [],
  },
  {
    slug: 'african-relationship-matters',
    title: 'African Relationship Matters',
    description: 'A planned series. No episodes have been published yet.',
    status: 'coming_soon',
    coverPath: null,
    characterSlugs: [],
  },
]

export const episodes: Episode[] = [
  {
    slug: 'your-fathers-house',
    title: 'Your Father’s House',
    description:
      'Oche makes a mistake at home and becomes afraid to return. He decides to stay with Itu, but his friend gives him a lesson about family, forgiveness, consequences and God’s love.',
    seriesSlug: 'itu-and-oche',
    categorySlug: 'life-lessons',
    characterSlugs: ['itu', 'oche'],
    durationSeconds: 72,
    publishedAt: '2026-12-08',
    status: 'published',
    featured: true,
    language: 'Nigerian Pidgin with English subtitles',
    watchUrl: null,
    thumbnailPath: null,
    seoTitle: 'Your Father’s House | Itu & Oche',
    seoDescription:
      'Oche makes a mistake at home and is afraid to go back. Itu gives him a lesson about family, forgiveness and consequences. Watch in Nigerian Pidgin with English subtitles.',
    shareCopy: 'Oche is scared to go home. Itu has some wisdom for him.',
  },
]
