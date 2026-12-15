'use client'

import { useEffect } from 'react'

const UPDATE_CHECK_INTERVAL_MS = 15 * 60 * 1000

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return

    let reloading = false
    const hadController = Boolean(navigator.serviceWorker.controller)

    function handleControllerChange() {
      if (!hadController || reloading) return
      reloading = true
      window.location.reload()
    }

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)

    let intervalId: number | undefined
    let activeRegistration: ServiceWorkerRegistration | undefined

    function checkForUpdate() {
      activeRegistration?.update().catch(() => undefined)
    }

    function onVisible() {
      if (document.visibilityState === 'visible') {
        checkForUpdate()
      }
    }

    navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((registration) => {
        activeRegistration = registration

        if (registration.waiting) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' })
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing
          if (!installing) return
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              installing.postMessage({ type: 'SKIP_WAITING' })
            }
          })
        })

        // Force an immediate update check and continue checking in background / on app resume.
        checkForUpdate()
        intervalId = window.setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL_MS)
        document.addEventListener('visibilitychange', onVisible)
        window.addEventListener('online', checkForUpdate)
      })
      .catch(() => {
        // Service worker registration is progressive; failures do not block site usage.
      })

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', checkForUpdate)
      if (intervalId !== undefined) window.clearInterval(intervalId)
    }
  }, [])

  return null
}
