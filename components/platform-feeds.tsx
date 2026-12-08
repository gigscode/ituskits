import { SectionHeading } from '@/components/section-heading'
import { siteConfig } from '@/lib/site-config'

const headingId = 'platform-feeds-heading'

const followCards = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'tiktok', label: 'TikTok' },
] as const

export function PlatformFeeds() {
  const { youtube, facebook, instagram, tiktok } = siteConfig.social
  const youtubeUploadsPlaylistId = siteConfig.youtubeChannelId.replace(/^UC/, 'UU')
  const youtubeEmbedUrl = `https://www.youtube-nocookie.com/embed/videoseries?list=${youtubeUploadsPlaylistId}`
  const facebookEmbedUrl = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(facebook)}&tabs=timeline&width=500&height=600&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`
  const followUrls = { instagram, tiktok }
  const hasFollowCards = followCards.some((card) => followUrls[card.key] !== '')

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-8">
      <SectionHeading as="h2" id={headingId} eyebrow="Latest posts" title="Follow the stories" />

      {youtube !== '' || facebook !== '' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {youtube !== '' ? (
            <iframe
              src={youtubeEmbedUrl}
              title="Latest ITU SKITS videos on YouTube"
              loading="lazy"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="aspect-video w-full rounded-lg border border-border bg-card"
            />
          ) : null}
          {facebook !== '' ? (
            <iframe
              src={facebookEmbedUrl}
              title="Latest ITU SKITS posts on Facebook"
              loading="lazy"
              allow="clipboard-write; encrypted-media; web-share"
              className="h-[600px] w-full rounded-lg border border-border bg-card"
            />
          ) : null}
        </div>
      ) : null}

      {hasFollowCards ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {followCards.map((card) =>
            followUrls[card.key] !== '' ? (
              <li key={card.key}>
                <a
                  href={followUrls[card.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="text-lg font-semibold text-card-foreground">{card.label}</span>
                  <span aria-hidden="true" className="text-sm font-semibold text-primary group-hover:underline">
                    Follow
                  </span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ) : null,
          )}
        </ul>
      ) : null}
    </section>
  )
}
