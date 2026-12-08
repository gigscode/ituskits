'use client'

import type { ReactNode } from 'react'
import { trackEvent } from '@/lib/analytics'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

type PlatformKey = 'youtube' | 'facebook' | 'instagram' | 'tiktok'

const platformIcons: Record<PlatformKey, ReactNode> = {
  youtube: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4 shrink-0">
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.6 15.6V8.4l6.24 3.6-6.24 3.6Z" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4 shrink-0">
      <path d="M22.68 0H1.32C.59 0 0 .59 0 1.32v21.36C0 23.41.59 24 1.32 24h11.5v-9.29H9.69v-3.62h3.13V8.41c0-3.1 1.89-4.79 4.66-4.79 1.32 0 2.46.1 2.79.14v3.24h-1.92c-1.5 0-1.79.72-1.79 1.77v2.32h3.58l-.47 3.62h-3.11V24h6.12c.73 0 1.32-.59 1.32-1.32V1.32C24 .59 23.41 0 22.68 0Z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4 shrink-0">
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85 0 3.2-.01 3.58-.07 4.85-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07-3.2 0-3.58-.01-4.85-.07-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85 0-3.2.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84ZM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm6.4-11.85a1.44 1.44 0 1 0 1.44 1.44 1.44 1.44 0 0 0-1.44-1.44Z" />
    </svg>
  ),
  tiktok: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4 shrink-0">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3Z" />
    </svg>
  ),
}

const platforms: Array<{ key: PlatformKey; label: string; accentClassName: string }> = [
  { key: 'youtube', label: 'YouTube', accentClassName: 'text-primary' },
  { key: 'facebook', label: 'Facebook', accentClassName: 'text-accent' },
  { key: 'instagram', label: 'Instagram', accentClassName: 'text-primary' },
  { key: 'tiktok', label: 'TikTok', accentClassName: 'text-accent' },
]

type SocialLinksProps = {
  className?: string
  variant?: 'default' | 'topbar' | 'spotlight'
}

export function SocialLinks({ className, variant = 'default' }: SocialLinksProps) {
  const links = platforms.filter((platform) => siteConfig.social[platform.key] !== '')
  if (links.length === 0) return null

  return (
    <ul
      className={cn(
        'flex flex-wrap items-center gap-2',
        variant === 'topbar' && 'gap-1.5 sm:gap-2',
        className,
      )}
    >
      {links.map((platform) => (
        <li key={platform.key}>
          <a
            href={siteConfig.social[platform.key]}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('social_link_click', { platform: platform.key, location: variant })}
            className={cn(
              'group inline-flex items-center gap-2 font-semibold transition-all focus-visible:outline-none focus-visible:ring-3',
              variant === 'default' &&
                'h-10 rounded-md border border-input bg-card px-4 text-sm hover:border-primary hover:bg-primary/5 focus-visible:ring-ring/50',
              variant === 'topbar' &&
                'h-8 rounded-full border border-background/25 bg-background/12 px-3 text-xs font-bold tracking-wide text-background hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-accent-foreground focus-visible:ring-accent sm:h-9 sm:px-3.5 sm:text-sm',
              variant === 'spotlight' &&
                'h-11 rounded-full border-2 border-foreground/20 bg-card px-4 text-sm font-bold text-foreground shadow-sm hover:-translate-y-0.5 hover:border-foreground hover:bg-accent focus-visible:ring-foreground/50',
            )}
          >
            <span
              className={cn(
                'transition-colors',
                variant === 'topbar'
                  ? `${platform.accentClassName} group-hover:text-accent-foreground`
                  : 'text-primary group-hover:text-foreground',
              )}
            >
              {platformIcons[platform.key]}
            </span>
            <span>{platform.label}</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
