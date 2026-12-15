export type SupabaseConfig = {
  url: string
  anonKey: string
  serviceRoleKey: string
}

export type SupabaseAuthConfig = {
  url: string
  anonKey: string
}

export function getSupabaseAuthConfig(): SupabaseAuthConfig | null {
  const url = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '')
  const anonKey = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

  if (!url || !anonKey) {
    return null
  }

  return { url, anonKey }
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '')
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  const anonKey = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? serviceRoleKey

  if (!url || !serviceRoleKey) {
    return null
  }

  return { url, anonKey, serviceRoleKey }
}

export async function supabaseRest<T>(
  path: string,
  init: Omit<RequestInit, 'headers'> & { headers?: Record<string, string> } = {},
): Promise<{ ok: true; data: T } | { ok: false; status: number; reason: 'not_configured' | 'failed' }> {
  const config = getSupabaseConfig()
  if (!config) {
    return { ok: false, status: 0, reason: 'not_configured' }
  }

  try {
    const response = await fetch(`${config.url}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: config.serviceRoleKey,
        Authorization: `Bearer ${config.serviceRoleKey}`,
        'Content-Type': 'application/json',
        ...init.headers,
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      return { ok: false, status: response.status, reason: 'failed' }
    }

    const text = await response.text()
    const data = (text ? JSON.parse(text) : null) as T
    return { ok: true, data }
  } catch {
    return { ok: false, status: 0, reason: 'failed' }
  }
}
