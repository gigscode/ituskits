'use client'

import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export function PwaInstallButton() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const standaloneNavigator = navigator as Navigator & { standalone?: boolean }
    setIsInstalled(
      window.matchMedia('(display-mode: standalone)').matches || Boolean(standaloneNavigator.standalone),
    )

    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }

    function handleAppInstalled() {
      setIsInstalled(true)
      setInstallPrompt(null)
      setMessage('ITU SKITS has been installed.')
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  async function handleInstall() {
    setMessage('')

    if (!installPrompt) {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
      setMessage(
        isIOS
          ? 'In Safari, tap Share, then Add to Home Screen.'
          : 'Open your browser menu and choose Install app or Add to Home Screen.',
      )
      return
    }

    try {
      await installPrompt.prompt()
      const choice = await installPrompt.userChoice
      setInstallPrompt(null)
      if (choice.outcome === 'accepted') setMessage('Thanks for installing ITU SKITS.')
    } catch {
      setInstallPrompt(null)
      setMessage('Could not open the install prompt. Use your browser menu to install the app.')
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleInstall}
        disabled={isInstalled}
        className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'gap-2')}
      >
        <Download aria-hidden="true" />
        {isInstalled ? 'App installed' : 'Install app'}
      </button>
      {message ? (
        <p role="status" aria-live="polite" className="max-w-xs text-sm text-muted-foreground">
          {message}
        </p>
      ) : null}
    </div>
  )
}
