import { supabaseRest } from '@/lib/supabase-rest'

export type UserRole = 'user' | 'admin' | 'super_admin'

export async function getUserRole(userId: string): Promise<UserRole | null> {
  const res = await supabaseRest<Array<{ role: string }>>(
    `user_roles?user_id=eq.${encodeURIComponent(userId)}&select=role&limit=1`,
  )

  if (!res.ok) return null
  const role = res.data?.[0]?.role
  return role === 'user' || role === 'admin' || role === 'super_admin' ? role : null
}
