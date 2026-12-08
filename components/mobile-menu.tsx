'use client'

import Link from 'next/link'
import { useEffect, useId, useState } from 'react'
import { SocialLinks } from '@/components/social-links'
import { buttonVariants } from '@/components/ui/button'
import { primaryNavigation } from '@/lib/navigation'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

const openedClipPath = 'circle(150% at 100% 0%)'
const closedClipPath = 'circle(0px at 100% 0%)'

export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="relative z-[60] flex size-11 items-center justify-center rounded-full border-2 border-foreground bg-card transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        <span aria-hidden="true" className="relative block h-4 w-5">
          <span
            className={cn(
              'absolute left-0 top-0 h-0.5 w-5 rounded-full bg-foreground transition-all duration-300 motion-reduce:transition-none',
              open && 'top-[7px] rotate-45'
            )}
          />
          <span
            className={cn(
              'absolute right-0 top-[14px] h-0.5 w-2.5 rounded-full bg-foreground transition-all duration-300 motion-reduce:transition-none',
              open && 'left-0 top-[7px] w-5 -rotate-45'
            )}
          />
        </span>
      </button>

      <div
        id={panelId}
        style={{ clipPath: open ? openedClipPath : closedClipPath }}
        className={cn(
          'fixed inset-0 z-[50] flex flex-col bg-primary transition-[clip-path,visibility] duration-500 ease-out motion-reduce:transition-none',
          !open && 'invisible'
        )}
      >
        <div className="flex h-16 shrink-0 items-center px-4 sm:px-6">
          <span className="font-display text-xl font-extrabold tracking-tight text-foreground">ITU SKITS</span>
        </div>

        <nav aria-label="Mobile" className="flex flex-1 flex-col justify-between gap-8 px-4 pb-8 pt-6 sm:px-6">
          <ul className="flex flex-col">
            {primaryNavigation.map((link, index) => (
              <li
                key={link.href}
                style={{ transitionDelay: open ? `${150 + index * 60}ms` : '0ms' }}
                className={cn(
                  'border-b border-foreground/20 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none',
                  open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                )}
              >
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-sm py-3 font-display text-4xl font-extrabold leading-tight tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-foreground/50 sm:text-5xl"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-5">
            <SocialLinks variant="spotlight" />
            <Link
              href="/episodes"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ size: 'lg' }),
                'h-14 w-full bg-foreground text-lg font-bold text-background hover:bg-foreground/90'
              )}
            >
              Watch episodes
            </Link>
            <p className="font-display text-2xl font-extrabold leading-tight text-foreground">{siteConfig.tagline}</p>
          </div>
        </nav>
      </div>
    </div>
  )
}
