// Values left empty stay hidden on the site: no link, handle, or media kit is shown until the owner adds it here.
export const siteConfig = {
  name: 'ITU SKITS',
  tagline: 'African Stories. Universal Laughter.',
  description:
    'ITU SKITS creates original African animated stories and characters about everyday life, family, faith and village wahala, told in Nigerian Pidgin with English subtitles.',
  locale: 'en_NG',
  keywords: [
    'African animated stories',
    'Nigerian animation',
    'African cartoons',
    'Nigerian Pidgin animation',
    'African comedy stories',
    'African storytelling',
    'animated life lessons',
  ],
  contactEmail: '',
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

export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : 'http://localhost:3000'

export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString()
}
