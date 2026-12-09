import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Artwork } from '@/components/artwork'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-20 lg:py-28">
        <div className="flex flex-col gap-7 animate-rise">
          <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.18em] uppercase">
            <span aria-hidden="true" className="h-0.5 w-8 bg-primary" />
            African animation and entertainment
          </p>
          <h1 className="font-display text-5xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Animated wisdom hacks.
          </h1>
          <p className="max-w-xl text-xl leading-relaxed text-pretty text-foreground/85 sm:text-2xl">
            Short animated stories packed with practical wisdom for people building better choices, stronger
            relationships, and a life that wins.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-row sm:items-center">
            <a
              href="#platform-feeds-heading"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'h-14 w-full justify-center gap-2 px-3 text-center text-sm whitespace-nowrap sm:h-12 sm:w-auto sm:px-6 sm:text-base',
              )}
            >
              Watch Latest Episode
              <ArrowRight aria-hidden="true" />
            </a>
            <Link
              href="/characters"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-14 w-full justify-center px-3 text-center text-sm whitespace-nowrap sm:h-12 sm:w-auto sm:px-6 sm:text-base',
              )}
            >
              Meet the Characters
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 animate-rise [animation-delay:150ms] sm:gap-6">
          <Artwork
            src="/itu.jpeg"
            alt="Itu character artwork"
            label="Itu"
            className="aspect-[4/5] translate-y-8"
          />
          <Artwork
            src="/oche.jpeg"
            alt="Oche character artwork"
            label="Oche"
            className="aspect-[4/5]"
          />
        </div>
      </div>
    </section>
  )
}
