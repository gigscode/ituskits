'use client'

import { trackEvent } from '@/lib/analytics'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

const platforms = [
  { key: 'youtube', label: 'YouTube' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'tiktok', label: 'TikTok' },
] as const

export function SocialLinks({ className }: { className?: string }) {
  const links = platforms.filter((platform) => siteConfig.social[platform.key] !== '')
  if (links.length === 0) return null

  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {links.map((platform) => (
        <li key={platform.key}>
          <a
            href={siteConfig.social[platform.key]}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('social_link_click', { platform: platform.key })}
            className="inline-flex h-9 items-center rounded-md border border-input bg-card px-3.5 text-sm font-semibold transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {platform.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
