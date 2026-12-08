'use client'

import { Link2, Share2 } from 'lucide-react'
import { useState } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { trackEvent } from '@/lib/analytics'
import { cn } from '@/lib/utils'

type SharePanelProps = {
  url: string
  title: string
  shareText: string
}

const shareLinkClassName = buttonVariants({ variant: 'outline' })

export function SharePanel({ url, title, shareText }: SharePanelProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    trackEvent('share_click', { method: 'copy_link' })
  }

  async function shareNatively() {
    if (!('share' in navigator)) {
      await copyLink()
      return
    }
    try {
      await navigator.share({ title, text: shareText, url })
      trackEvent('share_click', { method: 'native' })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      await copyLink()
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-wrap gap-2">
        <li>
          <button type="button" onClick={shareNatively} className={cn(shareLinkClassName, 'gap-2')}>
            <Share2 aria-hidden="true" />
            Share
          </button>
        </li>
        <li>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('share_click', { method: 'whatsapp' })}
            className={shareLinkClassName}
          >
            WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a
            href={facebookHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('share_click', { method: 'facebook' })}
            className={shareLinkClassName}
          >
            Facebook<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a
            href={xHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('share_click', { method: 'x' })}
            className={shareLinkClassName}
          >
            X<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
        <li>
          <button type="button" onClick={copyLink} className={cn(shareLinkClassName, 'gap-2')}>
            <Link2 aria-hidden="true" />
            Copy link
          </button>
        </li>
      </ul>
      <p aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {copyState === 'copied' ? 'Link copied to your clipboard.' : null}
        {copyState === 'failed' ? 'Copying is not available here. Select the address bar link instead.' : null}
      </p>
    </div>
  )
}
