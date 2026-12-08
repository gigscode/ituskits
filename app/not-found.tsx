import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-4 py-16 sm:px-6">
        <p className="text-sm font-semibold tracking-[0.18em] uppercase">Error 404</p>
        <h1 className="font-display text-4xl font-extrabold text-balance sm:text-5xl">This page has wandered off.</h1>
        <p className="text-lg text-pretty text-foreground/85">
          The link may be old or mistyped. Explore the shop, characters, or head back to the homepage.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={cn(buttonVariants({ size: 'lg' }), 'h-11 px-6 text-base')}>
            Back to homepage
          </Link>
          <Link href="/shop" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-6 text-base')}>
            Visit the shop
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
