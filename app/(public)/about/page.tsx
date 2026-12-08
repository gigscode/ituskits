import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'About',
  description:
    'ITU SKITS is an original African animation and entertainment brand building a franchise around recurring characters, family stories and Nigerian Pidgin humour.',
  alternates: { canonical: '/about' },
}

const pillars = [
  {
    title: 'Everyday African stories',
    description:
      'Itu and Oche navigate the relatable moments families, friends and communities across Africa know by heart.',
  },
  {
    title: 'Nigerian Pidgin, global reach',
    description:
      'Authentic Pidgin dialogue paired with clear English subtitles keeps the original voice intact for viewers everywhere.',
  },
  {
    title: 'A growing universe',
    description:
      'From short animated skits to recurring series, books, training and licensed merch, every release expands the world.',
  },
]

export default function AboutPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16">
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="flex flex-col gap-6">
          <SectionHeading
            as="h1"
            eyebrow="About ITU SKITS"
            title="Original stories from an African point of view"
          />
          <p className="text-xl leading-[1.7] text-pretty text-foreground/85 sm:text-[22px]">
            ITU SKITS is an original animation and entertainment brand. Our stories follow recurring characters, Itu
            and Oche, through the everyday situations that families, friends and communities across Africa will
            recognise.
          </p>
          <p className="text-xl leading-[1.7] text-pretty text-foreground/85 sm:text-[22px]">
            The humour is warm, the dialogue is Nigerian Pidgin with clear English subtitles, and every lesson is
            crafted to land gently with family-friendly stories at the centre.
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link href="/characters" className={cn(buttonVariants({ size: 'lg' }), 'h-12 px-6 text-base')}>
              Meet the characters
            </Link>
            <Link
              href="/partnerships"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-12 px-6 text-base')}
            >
              Work with us
            </Link>
          </div>
        </div>

        <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <Image
            src="/images/editorial/story-studio.jpg"
            alt="ITU SKITS animation studio desk with storyboard frames, drawing tablet, film reel and microphone"
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <section aria-label="What drives our stories" className="grid gap-6 md:grid-cols-3">
        {pillars.map((pillar) => (
          <article key={pillar.title} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold">{pillar.title}</h2>
            <p className="text-lg leading-relaxed text-pretty text-foreground/85">{pillar.description}</p>
          </article>
        ))}
      </section>
    </main>
  )
}
