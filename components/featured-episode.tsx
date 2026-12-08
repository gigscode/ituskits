import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { EpisodeMeta } from '@/components/episode-meta'
import { EpisodeThumbnail } from '@/components/episode-thumbnail'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { getCategoryBySlug, getSeriesBySlug } from '@/lib/content/queries'
import type { Episode } from '@/lib/content/types'
import { cn } from '@/lib/utils'

type FeaturedEpisodeProps = {
  episode: Episode
  eyebrow: string
  headingId: string
}

export function FeaturedEpisode({ episode, eyebrow, headingId }: FeaturedEpisodeProps) {
  const series = getSeriesBySlug(episode.seriesSlug)
  const category = getCategoryBySlug(episode.categorySlug)

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-2 md:items-center md:py-20"
    >
      <EpisodeThumbnail
        title={episode.title}
        src={episode.thumbnailPath}
        priority
        sizes="(min-width: 768px) 50vw, 100vw"
      />
      <div className="flex flex-col gap-5">
        <SectionHeading as="h2" id={headingId} eyebrow={eyebrow} title={episode.title} />
        <p className="text-xl leading-relaxed text-pretty text-foreground/85 sm:text-[22px]">{episode.description}</p>
        <EpisodeMeta episode={episode} seriesTitle={series?.title} categoryName={category?.name} />
        <div>
          <Link
            href={`/episodes/${episode.slug}`}
            className={cn(buttonVariants({ size: 'lg' }), 'h-11 gap-2 px-6 text-base')}
          >
            Watch episode
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
