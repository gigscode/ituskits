import Link from 'next/link'
import { PwaInstallButton } from '@/components/pwa-install-button'
import { SocialLinks } from '@/components/social-links'
import { informationNavigation, primaryNavigation } from '@/lib/navigation'
import { siteConfig } from '@/lib/site-config'

const footerLinkClassName =
  'text-foreground/85 transition-colors hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <p className="font-display text-2xl font-extrabold tracking-tight">ITU SKITS</p>
          <p className="max-w-sm text-lg text-muted-foreground">{siteConfig.tagline}</p>
          {siteConfig.contactEmail ? (
            <a href={`mailto:${siteConfig.contactEmail}`} className={footerLinkClassName}>
              {siteConfig.contactEmail}
            </a>
          ) : null}
          <PwaInstallButton />
          <SocialLinks />
        </div>

        <nav aria-label="Explore">
          <p className="text-sm font-semibold uppercase tracking-wider">Explore</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {primaryNavigation.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={footerLinkClassName}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Information">
          <p className="text-sm font-semibold uppercase tracking-wider">Information</p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {informationNavigation.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={footerLinkClassName}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
          <p>© {year} ITU SKITS. All rights reserved.</p>
          <p>Nigerian Pidgin with English subtitles</p>
        </div>
      </div>
    </footer>
  )
}
