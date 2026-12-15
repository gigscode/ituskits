import Image from 'next/image'
import Link from 'next/link'
import { MobileMenu } from '@/components/mobile-menu'
import { SocialLinks } from '@/components/social-links'
import { buttonVariants } from '@/components/ui/button'
import { primaryNavigation } from '@/lib/navigation'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

const navLinkClassName =
  'text-sm font-semibold text-foreground/85 transition-colors hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export function SiteHeader() {
  return (
    <>
      <div className="bg-foreground text-background">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] uppercase sm:text-sm">
            <span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-full bg-accent" />
            <span>Watch now</span>
          </p>
          <SocialLinks variant="topbar" />
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-border bg-background">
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
          <Link href="/account" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-10 px-3')}>
            Account
          </Link>
          <Link
            href="/shop#shop-free-download"
            className={cn(buttonVariants({ size: 'lg' }), 'hidden h-10 px-4 sm:inline-flex')}
          >
            Freebies
          </Link>
          <MobileMenu />
        </div>
        </div>
      </header>
    </>
  )
}
