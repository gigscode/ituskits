import { getUserRole } from '@/lib/auth'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getSupabaseAuthConfig, getSupabaseConfig } from '@/lib/supabase-rest'

export function isStudioConfigured(): boolean {
  return getSupabaseAuthConfig() !== null && getSupabaseConfig() !== null
}

export async function getStudioAdmin(): Promise<{ email: string } | null> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null

  const { data, error } = await supabase.auth.getUser()
  const email = data.user?.email?.trim().toLowerCase()
  if (error || !data.user || !email || (await getUserRole(data.user.id)) !== 'super_admin') return null

  return { email }
}

export async function signInStudioAdmin(
  email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = await createSupabaseServerClient()
  if (!supabase || !isStudioConfigured()) {
    return { ok: false, message: 'Supabase Auth is not configured in environment variables yet.' }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })

  if (error || !data.user) {
    return { ok: false, message: 'Incorrect email or password.' }
  }

  if ((await getUserRole(data.user.id)) !== 'super_admin') {
    await supabase.auth.signOut()
    return { ok: false, message: 'This account does not have studio access.' }
  }

  return { ok: true }
}

export async function signOutStudioAdmin(): Promise<void> {
  const supabase = await createSupabaseServerClient()
  if (supabase) await supabase.auth.signOut()
}
