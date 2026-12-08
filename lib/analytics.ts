declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>
  }
}

// No analytics tag is loaded yet. Events queue in dataLayer, so a tag added later receives them.
export function trackEvent(name: string, params: Record<string, string> = {}): void {
  if (typeof window === 'undefined') return
  window.dataLayer?.push({ event: name, ...params })
}
