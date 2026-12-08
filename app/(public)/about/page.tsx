import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { SectionHeading } from '@/components/section-heading'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'About',
  description:
    'ITU SKITS is an original African animation and entertainment brand building a franchise around recurring characters, family stories and Nigerian Pidgin humour.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading
        as="h1"
        eyebrow="About ITU SKITS"
        title="Original stories from an African point of view"
      />
      <div className="flex flex-col gap-6 text-lg leading-relaxed text-pretty text-foreground/85">
        <p>
          ITU SKITS is an original animation and entertainment brand. Our stories follow recurring characters, Itu and
          Oche, through the everyday situations that families, friends and communities across Africa will recognise.
        </p>
        <p>
          Our dialogue is written in Nigerian Pidgin, with clear English subtitles so the stories reach audiences in
          Nigeria, across the African diaspora and around the world. The humour is warm and the lessons are meant to
          land gently, with family-friendly stories at the centre.
        </p>
        <p>
          We are building toward a franchise with a growing universe of characters, series, publishing, merchandise
          and character licensing. Every new story adds to that world.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/characters" className={cn(buttonVariants({ size: 'lg' }), 'h-11 px-6 text-base')}>
          Meet the characters
        </Link>
        <Link href="/partnerships" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-6 text-base')}>
          Work with us
        </Link>
      </div>
    </main>
  )
}
