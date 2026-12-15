// Values left empty stay hidden on the site: no link, handle, or media kit is shown until the owner adds it here.
export const siteConfig = {
  name: 'ITU SKITS',
  tagline: 'Animated wisdom hacks.',
  description:
    'ITU SKITS creates original African animated stories, characters, creator training, and brand collaborations built around practical life wisdom, ambition, relationships, and growth, told in Nigerian Pidgin with English subtitles.',
  locale: 'en_NG',
  keywords: [
    'ITU SKITS',
    'Animated wisdom hacks',
    'African animated stories',
    'Nigerian animation',
    'Nigerian Pidgin animation',
    'African storytelling',
    'animation training',
    'animated life wisdom',
  ],
  contactEmail: 'ituwaafrica@gmail.com',
  whatsappCommunityUrl: '',
  mediaKitUrl: '',
  youtubeChannelId: 'UCIqXu066idXR5QMkwvteWgw',
  social: {
    youtube: 'https://www.youtube.com/@ituskits',
    facebook: 'https://www.facebook.com/ituskits/',
    instagram: 'https://www.instagram.com/ituskits01/',
    tiktok: 'https://www.tiktok.com/@official_ituskits',
  },
}

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '')

export const siteUrl =
  configuredSiteUrl ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString()
}
