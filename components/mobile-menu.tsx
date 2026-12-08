'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { SocialLinks } from '@/components/social-links'
import { buttonVariants } from '@/components/ui/button'
import { primaryNavigation } from '@/lib/navigation'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

const openedClipPath = 'circle(150% at 100% 0%)'
const closedClipPath = 'circle(0px at 100% 0%)'

export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const panelId = useId()

  useEffect(() => {
    setMounted(true)
  }, [])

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

  const panel = (
    <div
      id={panelId}
      aria-hidden={!open}
      style={{ clipPath: open ? openedClipPath : closedClipPath }}
      className={cn(
        'fixed inset-0 z-[60] flex h-dvh flex-col overflow-y-auto bg-primary transition-[clip-path,visibility] duration-500 ease-out motion-reduce:transition-none',
        !open && 'pointer-events-none invisible'
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl shrink-0 items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
          aria-label={`${siteConfig.name} home`}
          className="inline-flex shrink-0 items-center rounded-lg bg-background/95 px-2 py-0.5 shadow-xs focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-foreground/50"
        >
          <Image
            src="/ituSkits Logo.png"
            alt={siteConfig.name}
            width={979}
            height={733}
            className="h-11 w-auto object-contain"
          />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
          className="flex size-11 items-center justify-center rounded-full border-2 border-foreground bg-card transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-foreground/50"
        >
          <span aria-hidden="true" className="relative block h-4 w-5">
            <span className="absolute left-0 top-[7px] h-0.5 w-5 rotate-45 rounded-full bg-foreground" />
            <span className="absolute left-0 top-[7px] h-0.5 w-5 -rotate-45 rounded-full bg-foreground" />
          </span>
        </button>
      </div>

      <nav
        aria-label="Mobile"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-8 px-4 pb-8 pt-4 sm:px-6"
      >
        <ul className="flex flex-col">
          {primaryNavigation.map((link, index) => (
            <li
              key={link.href}
              style={{ transitionDelay: open ? `${150 + index * 50}ms` : '0ms' }}
              className={cn(
                'border-b border-foreground/20 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none',
                open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              )}
            >
              <Link
                href={link.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="block rounded-sm py-2.5 font-display text-3xl leading-tight font-extrabold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-foreground/50 sm:text-4xl"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-5">
          <SocialLinks variant="spotlight" />
          <Link
            href="/shop#shop-free-download"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
            className={cn(
              buttonVariants({ size: 'lg' }),
              'h-14 w-full bg-foreground text-lg font-bold text-background hover:bg-foreground/90'
            )}
          >
            Freebies
          </Link>
          <p className="font-display text-2xl leading-tight font-extrabold text-foreground">{siteConfig.tagline}</p>
        </div>
      </nav>
    </div>
  )

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={panelId}
        className="relative flex size-11 items-center justify-center rounded-full border-2 border-foreground bg-card transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="sr-only">Open menu</span>
        <span aria-hidden="true" className="relative block h-4 w-5">
          <span className="absolute left-0 top-0 h-0.5 w-5 rounded-full bg-foreground" />
          <span className="absolute right-0 top-[14px] h-0.5 w-2.5 rounded-full bg-foreground" />
        </span>
      </button>

      {mounted ? createPortal(panel, document.body) : null}
    </div>
  )
}
