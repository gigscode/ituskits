import { cookies } from 'next/headers'
import { siteConfig } from '@/lib/site-config'
import { getSupabaseConfig } from '@/lib/supabase-rest'

const STUDIO_COOKIE_NAME = 'ituskits_studio_token'

export function getAllowedAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? siteConfig.contactEmail).trim().toLowerCase()
}

export function isStudioConfigured(): boolean {
  return getSupabaseConfig() !== null && getAllowedAdminEmail() !== ''
}

export async function getStudioAdmin(): Promise<{ email: string } | null> {
  const config = getSupabaseConfig()
  const allowedEmail = getAllowedAdminEmail()
  if (!config || !allowedEmail) return null

  const cookieStore = await cookies()
  const token = cookieStore.get(STUDIO_COOKIE_NAME)?.value
  if (!token) return null

  try {
    const response = await fetch(`${config.url}/auth/v1/user`, {
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    })

    if (!response.ok) return null
    const user = (await response.json()) as { email?: string }
    const userEmail = user.email?.trim().toLowerCase() ?? ''
    if (!userEmail || userEmail !== allowedEmail) return null

    return { email: userEmail }
  } catch {
    return null
  }
}

export async function signInStudioAdmin(
  email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const config = getSupabaseConfig()
  const allowedEmail = getAllowedAdminEmail()
  if (!config || !allowedEmail) {
    return { ok: false, message: 'Supabase Auth is not configured in environment variables yet.' }
  }

  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail !== allowedEmail) {
    return { ok: false, message: 'This email is not approved for studio access.' }
  }

  try {
    const response = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: config.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: normalizedEmail, password }),
      cache: 'no-store',
    })

    if (!response.ok) {
      return { ok: false, message: 'Incorrect email or password.' }
    }

    const session = (await response.json()) as { access_token?: string; expires_in?: number; user?: { email?: string } }
    if (!session.access_token || session.user?.email?.trim().toLowerCase() !== allowedEmail) {
      return { ok: false, message: 'Could not verify studio admin session.' }
    }

    const cookieStore = await cookies()
    cookieStore.set(STUDIO_COOKIE_NAME, session.access_token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: session.expires_in ?? 3600,
    })

    return { ok: true }
  } catch {
    return { ok: false, message: 'Unable to reach authentication service. Please try again.' }
  }
}

export async function signOutStudioAdmin(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(STUDIO_COOKIE_NAME)
}
