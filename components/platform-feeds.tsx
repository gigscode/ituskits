import { ArrowUpRight, Play } from 'lucide-react'
import Link from 'next/link'
import { CreativeBlob } from '@/components/creative-blob'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

const headingId = 'platform-feeds-heading'

export function PlatformFeeds() {
  const { youtube } = siteConfig.social
  const youtubeUploadsPlaylistId = siteConfig.youtubeChannelId.replace(/^UC/, 'UU')
  const youtubeEmbedUrl = `https://www.youtube-nocookie.com/embed/videoseries?list=${youtubeUploadsPlaylistId}`

  if (youtube === '') return null

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-14 sm:px-6 md:py-20"
    >
      <SectionHeading
        as="h2"
        id={headingId}
        eyebrow="Watch now"
        title="Press play on the latest drops"
        description="Catch the newest animated wisdom hacks directly on YouTube, then step inside the universe behind every story."
        className="[&_h2]:scroll-mt-24"
      />

      <div className="grid items-stretch gap-6 lg:grid-cols-[1.35fr_0.95fr]">
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <iframe
            src={youtubeEmbedUrl}
            title="Latest ITU SKITS videos on YouTube"
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="aspect-video size-full"
          />
        </div>

        <aside className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-[34px_16px_38px_18px] border border-border bg-foreground p-6 text-background shadow-md sm:p-8">
          <CreativeBlob
            variant={0}
            className="absolute -top-12 -right-12 size-48 text-[#E86A58]/35"
            accentClassName="fill-[#FFBA38]"
          />
          <CreativeBlob
            variant={3}
            className="absolute -bottom-16 -left-10 size-44 text-[#FFBA38]/25"
            accentClassName="fill-[#3DA872]"
            delayMs={900}
          />

          <div className="relative flex flex-col gap-4">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-accent px-3.5 py-1 text-xs font-bold tracking-[0.14em] text-accent-foreground uppercase">
              <Play className="size-3.5 fill-current" aria-hidden="true" />
              Official channel
            </span>
            <h3 className="font-display text-3xl leading-tight font-extrabold text-balance">
              New stories built for real life
            </h3>
            <p className="text-lg leading-relaxed text-pretty text-background/85">
              Every skit takes a sharp look at ambition, relationships, character, and the choices that shape your
              future. Watch full episodes on YouTube or browse the character world right here.
            </p>
          </div>

          <div className="relative flex flex-wrap gap-3">
            <a
              href={youtube}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'h-12 gap-2 bg-accent px-6 text-base font-bold text-accent-foreground hover:bg-accent/90',
              )}
            >
              Watch on YouTube
              <ArrowUpRight className="size-4" aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Link
              href="/shop"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-12 border-background/30 bg-transparent px-6 text-base text-background hover:bg-background/10 hover:text-background',
              )}
            >
              Explore shop
            </Link>
          </div>
        </aside>
      </div>
    </section>
  )
}
