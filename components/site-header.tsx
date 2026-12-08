import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { primaryNavigation } from '@/lib/navigation'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

const navLinkClassName =
  'text-sm font-semibold text-foreground/85 transition-colors hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Image
            src="/ituSkits Logo.png"
            alt={siteConfig.name}
            width={979}
            height={733}
            priority
            className="h-12 w-auto object-contain"
          />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {primaryNavigation.map((link) => (
            <Link key={link.href} href={link.href} className={navLinkClassName}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/episodes"
            className={cn(buttonVariants({ size: 'lg' }), 'hidden h-10 px-4 sm:inline-flex')}
          >
            Watch episodes
          </Link>
          <details className="relative lg:hidden">
            <summary className="flex h-10 cursor-pointer list-none items-center rounded-md border border-input bg-card px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute right-0 top-12 z-50 flex w-64 flex-col gap-1 rounded-lg border border-border bg-card p-2 shadow-lg"
            >
              <Link href="/episodes" className={cn(navLinkClassName, 'rounded-md px-3 py-3 hover:bg-muted sm:hidden')}>
                Watch episodes
              </Link>
              {primaryNavigation.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(navLinkClassName, 'rounded-md px-3 py-3 hover:bg-muted')}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
