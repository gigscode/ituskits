import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'About',
  description:
    'ITU SKITS is an original African animation studio building a character universe, creator training, direct community, and brand partnerships around practical life wisdom.',
  alternates: { canonical: '/about' },
}

const pillars = [
  {
    title: 'An original character universe',
    description:
      'Itu, Oche, and recurring series collections explore ambition, trust, love, and the choices that shape real lives.',
  },
  {
    title: 'Creator guides & training',
    description:
      'Through free animation PDFs, storytelling ebooks, and video training, we help new creators turn ideas into stories that travel.',
  },
  {
    title: 'Direct community & brand partnerships',
    description:
      'We connect directly with our audience off-algorithm and collaborate with ambitious brands on sponsored stories, licensing, and merch.',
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
            title="Animated wisdom hacks built for ambitious people"
          />
          <p className="text-xl leading-[1.7] text-pretty text-foreground/85 sm:text-[22px]">
            ITU SKITS is an original African animation and entertainment brand. Our stories follow Itu, Oche, and a
            growing cast through the everyday choices, relationships, and turning points people care about most.
          </p>
          <p className="text-xl leading-[1.7] text-pretty text-foreground/85 sm:text-[22px]">
            Written in Nigerian Pidgin with clear English subtitles, every story blends sharp wit with practical wisdom
            you can carry into real life without ever feeling lectured.
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link href="/characters" className={cn(buttonVariants({ size: 'lg' }), 'h-12 px-6 text-base')}>
              Explore the universe
            </Link>
            <Link
              href="/shop"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-12 px-6 text-base')}
            >
              Visit shop &amp; training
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

      <section aria-label="Our four home-base pillars" className="grid gap-6 md:grid-cols-3">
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
