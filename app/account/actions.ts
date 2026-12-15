'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { appendAccountFollowUp, createAccountThread, listAccountThreads } from '@/lib/account-threads'
import { checkAskRateLimit } from '@/lib/ask-rate-limit'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { askFollowUpSchema, askSchema } from '@/lib/validation'
import { absoluteUrl } from '@/lib/site-config'
import type { ThreadWithMessages } from '@/lib/ask-threads'

const credentialsSchema = z.object({
  email: z.string().trim().pipe(z.email('Enter a valid email address.')),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
})

export type AccountAuthResult = { ok: true; message: string } | { ok: false; message: string }

export async function registerAccountAction(formData: FormData): Promise<AccountAuthResult> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) {
    return {
      ok: false,
      message: z.flattenError(parsed.error).fieldErrors.email?.[0] ??
        z.flattenError(parsed.error).fieldErrors.password?.[0] ??
        'Check your email and password.',
    }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { ok: false, message: 'Account sign-up is not configured yet.' }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { emailRedirectTo: absoluteUrl('/auth/callback') },
  })
  if (error) {
    return { ok: false, message: 'Could not create the account. Check the details and try again.' }
  }

  revalidatePath('/account')
  return {
    ok: true,
    message: data.session
      ? 'Your account is ready. You can start an account-linked conversation.'
      : 'Check your email to confirm your account, then sign in here.',
  }
}

export async function signInAccountAction(formData: FormData): Promise<AccountAuthResult> {
  const parsed = credentialsSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors
    return { ok: false, message: errors.email?.[0] ?? errors.password?.[0] ?? 'Check your email and password.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { ok: false, message: 'Account sign-in is not configured yet.' }

  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return { ok: false, message: 'Email or password is incorrect, or the email is not confirmed.' }

  revalidatePath('/account')
  return { ok: true, message: 'Signed in.' }
}

export async function signOutAccountAction(): Promise<void> {
  const supabase = await createSupabaseServerClient()
  if (supabase) await supabase.auth.signOut()
  revalidatePath('/account')
}

export async function loadAccountThreadsAction(): Promise<
  { ok: true; threads: ThreadWithMessages[] }
  | { ok: false; message: string }
> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { ok: false, message: 'Account sign-in is not configured.' }

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return { ok: false, message: 'Sign in again to view your conversations.' }

  const result = await listAccountThreads(data.user.id)
  if (!result.ok) return { ok: false, message: 'Could not load your conversations. Please try again.' }
  return { ok: true, threads: result.threads }
}

export async function createAccountThreadAction(
  formData: FormData,
): Promise<{ ok: true; thread: ThreadWithMessages } | { ok: false; message: string }> {
  if (String(formData.get('website_url') ?? '') !== '') {
    return { ok: false, message: 'Could not send your message. Please try again.' }
  }

  if (!(await checkAskRateLimit())) {
    return { ok: false, message: 'You have sent a lot of messages. Please wait a little and try again.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { ok: false, message: 'Account sign-in is not configured.' }

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return { ok: false, message: 'Sign in again to start a conversation.' }

  const parsed = askSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors
    return {
      ok: false,
      message: errors.message?.[0] ?? errors.topic?.[0] ?? errors.agreed?.[0] ?? 'Check your message and try again.',
    }
  }

  const result = await createAccountThread(data.user.id, {
    message: parsed.data.message,
    topic: parsed.data.topic,
  })
  if (!result.ok) return { ok: false, message: 'Could not send your message. Please try again.' }

  revalidatePath('/account')
  return { ok: true, thread: result.thread }
}

export async function sendAccountFollowUpAction(
  threadId: string,
  formData: FormData,
): Promise<{ ok: true; thread: ThreadWithMessages } | { ok: false; message: string }> {
  if (String(formData.get('website_url') ?? '') !== '') {
    return { ok: false, message: 'Could not send your message. Please try again.' }
  }

  if (!z.uuid().safeParse(threadId).success) return { ok: false, message: 'This conversation could not be found.' }
  if (!(await checkAskRateLimit())) {
    return { ok: false, message: 'You have sent a lot of messages. Please wait a little and try again.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) return { ok: false, message: 'Account sign-in is not configured.' }

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return { ok: false, message: 'Sign in again to reply.' }

  const parsed = askFollowUpSchema.safeParse({ body: formData.get('body') })
  if (!parsed.success) {
    return {
      ok: false,
      message: z.flattenError(parsed.error).fieldErrors.body?.[0] ?? 'Write a reply before sending.',
    }
  }

  const result = await appendAccountFollowUp(data.user.id, threadId, parsed.data.body)
  if (!result.ok) {
    if (result.reason === 'closed') return { ok: false, message: 'This conversation is closed.' }
    if (result.reason === 'limit_reached') return { ok: false, message: 'You have reached the follow-up limit.' }
    if (result.reason === 'not_found') return { ok: false, message: 'This conversation expired or could not be found.' }
    return { ok: false, message: 'Could not send your reply. Please try again.' }
  }

  revalidatePath('/account')
  return { ok: true, thread: result.thread }
}
