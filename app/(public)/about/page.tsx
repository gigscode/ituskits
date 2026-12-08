import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { CreativeBlob } from '@/components/creative-blob'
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
    number: '01',
    tag: 'Universe',
    title: 'An original character universe',
    description:
      'Itu, Oche, and recurring series collections explore ambition, trust, love, and the choices that shape real lives.',
    cardClassName: 'bg-[#FFBA38] text-[#2C1A12] rounded-[34px_14px_30px_18px] hover:-rotate-[0.6deg]',
    tagClassName: 'bg-[#2C1A12] text-[#FAF5EE]',
    descClassName: 'text-[#2C1A12]/85',
    blobVariant: 0 as const,
    blobClassName: '-bottom-10 -right-8 size-40 text-[#FAF5EE]/45',
    blobAccentClassName: 'fill-[#E86A58]',
  },
  {
    number: '02',
    tag: 'Craft & learning',
    title: 'Creator guides & training',
    description:
      'Through free animation PDFs, storytelling ebooks, and video training, we help new creators turn ideas into stories that travel.',
    cardClassName: 'bg-[#2C1A12] text-[#FAF5EE] rounded-[16px_38px_18px_34px] hover:rotate-[0.6deg]',
    tagClassName: 'bg-[#E86A58] text-[#FAF5EE]',
    descClassName: 'text-[#FAF5EE]/85',
    blobVariant: 2 as const,
    blobClassName: '-top-10 -right-8 size-44 text-[#FFBA38]/30',
    blobAccentClassName: 'fill-[#E86A58]',
  },
  {
    number: '03',
    tag: 'Owned reach',
    title: 'Direct community & brand partnerships',
    description:
      'We connect directly with our audience off-algorithm and collaborate with ambitious brands on sponsored stories, licensing, and merch.',
    cardClassName: 'bg-[#CFEFE0] text-[#173A2B] rounded-[28px_16px_38px_14px] hover:-rotate-[0.5deg]',
    tagClassName: 'bg-[#173A2B] text-[#FAF5EE]',
    descClassName: 'text-[#173A2B]/85',
    blobVariant: 4 as const,
    blobClassName: '-bottom-10 -right-8 size-40 text-[#3DA872]/35',
    blobAccentClassName: 'fill-[#FFBA38]',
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

        <div className="relative aspect-video overflow-hidden rounded-[34px_16px_38px_16px] border border-border bg-card shadow-md">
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

      <section aria-label="Our home-base pillars" className="grid gap-6 md:grid-cols-3">
        {pillars.map((pillar, index) => (
          <article
            key={pillar.title}
            className={cn(
              'group relative flex min-h-64 flex-col justify-between gap-6 overflow-hidden p-7 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl sm:p-8',
              pillar.cardClassName,
            )}
          >
            <CreativeBlob
              variant={pillar.blobVariant}
              className={cn('absolute', pillar.blobClassName)}
              accentClassName={pillar.blobAccentClassName}
              delayMs={index * 700}
            />
            <div className="relative flex items-center justify-between gap-3">
              <span
                className={cn(
                  'inline-flex rounded-full px-3.5 py-1 text-xs font-bold tracking-[0.14em] uppercase',
                  pillar.tagClassName,
                )}
              >
                {pillar.tag}
              </span>
              <span className="font-display text-2xl font-extrabold opacity-55">{pillar.number}</span>
            </div>
            <div className="relative flex flex-col gap-2.5">
              <h2 className="font-display text-2xl leading-tight font-extrabold">{pillar.title}</h2>
              <p className={cn('text-lg leading-relaxed text-pretty', pillar.descClassName)}>{pillar.description}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
