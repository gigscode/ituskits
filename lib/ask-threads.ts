import { createHash, randomBytes } from 'node:crypto'
import { supabaseRest } from '@/lib/supabase-rest'

export const THREAD_MAX_USER_MESSAGES = 5

export type ThreadStatus = 'new' | 'replied' | 'video_pick' | 'closed'

export type ThreadMessage = {
  id: string
  thread_id: string
  sender: 'user' | 'admin'
  body: string
  created_at: string
}

export type AnonymousThread = {
  id: string
  user_id: string | null
  topic: string | null
  reply_contact: string | null
  status: ThreadStatus
  created_at: string
  last_activity_at: string
  expires_at: string
}

export type ThreadWithMessages = AnonymousThread & {
  messages: ThreadMessage[]
}

export function generateThreadToken(): string {
  const raw = randomBytes(8).toString('hex')
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`
}

export function normalizeThreadToken(rawToken: string): string {
  return rawToken.trim().toLowerCase().replace(/[^a-z0-9-]/g, '')
}

export function hashThreadToken(token: string): string {
  return createHash('sha256').update(normalizeThreadToken(token)).digest('hex')
}

export async function createAnonymousThread(input: {
  message: string
  topic: string
  replyContact: string
}): Promise<
  | { ok: true; token: string; thread: ThreadWithMessages }
  | { ok: false; reason: 'not_configured' | 'failed' }
> {
  const token = generateThreadToken()
  const tokenHash = hashThreadToken(token)

  const threadRes = await supabaseRest<AnonymousThread[]>('anonymous_threads', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      token_hash: tokenHash,
      topic: input.topic === '' ? null : input.topic,
      reply_contact: input.replyContact === '' ? null : input.replyContact,
      status: 'new',
    }),
  })

  if (!threadRes.ok || !threadRes.data?.[0]) {
    return { ok: false, reason: threadRes.ok ? 'failed' : threadRes.reason }
  }

  const thread = threadRes.data[0]
  const messageRes = await supabaseRest<ThreadMessage[]>('anonymous_thread_messages', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      thread_id: thread.id,
      sender: 'user',
      body: input.message,
    }),
  })

  if (!messageRes.ok || !messageRes.data?.[0]) {
    await supabaseRest(`anonymous_threads?id=eq.${encodeURIComponent(thread.id)}`, { method: 'DELETE' })
    return { ok: false, reason: messageRes.ok ? 'failed' : messageRes.reason }
  }

  return {
    ok: true,
    token,
    thread: { ...thread, messages: [messageRes.data[0]] },
  }
}

export async function getAnonymousThreadByToken(
  rawToken: string,
): Promise<{ ok: true; thread: ThreadWithMessages | null } | { ok: false; reason: 'not_configured' | 'failed' }> {
  const normalized = normalizeThreadToken(rawToken)
  if (normalized.length < 16) {
    return { ok: true, thread: null }
  }

  const tokenHash = hashThreadToken(normalized)
  const nowIso = new Date().toISOString()

  const threadRes = await supabaseRest<AnonymousThread[]>(
    `anonymous_threads?token_hash=eq.${encodeURIComponent(tokenHash)}&expires_at=gt.${encodeURIComponent(nowIso)}&select=id,user_id,topic,reply_contact,status,created_at,last_activity_at,expires_at&limit=1`,
  )

  if (!threadRes.ok) {
    return { ok: false, reason: threadRes.reason }
  }

  const thread = threadRes.data?.[0]
  if (!thread) {
    return { ok: true, thread: null }
  }

  const messagesRes = await supabaseRest<ThreadMessage[]>(
    `anonymous_thread_messages?thread_id=eq.${encodeURIComponent(thread.id)}&select=id,thread_id,sender,body,created_at&order=created_at.asc`,
  )

  if (!messagesRes.ok) {
    return { ok: false, reason: messagesRes.reason }
  }

  return {
    ok: true,
    thread: { ...thread, messages: messagesRes.data ?? [] },
  }
}

export async function appendUserFollowUp(
  rawToken: string,
  body: string,
): Promise<
  | { ok: true; thread: ThreadWithMessages }
  | { ok: false; reason: 'not_found' | 'closed' | 'limit_reached' | 'not_configured' | 'failed' }
> {
  const lookup = await getAnonymousThreadByToken(rawToken)
  if (!lookup.ok) {
    return { ok: false, reason: lookup.reason }
  }
  if (!lookup.thread) {
    return { ok: false, reason: 'not_found' }
  }
  if (lookup.thread.status === 'closed') {
    return { ok: false, reason: 'closed' }
  }

  const userMessageCount = lookup.thread.messages.filter((m) => m.sender === 'user').length
  if (userMessageCount >= THREAD_MAX_USER_MESSAGES) {
    return { ok: false, reason: 'limit_reached' }
  }

  const insertRes = await supabaseRest<ThreadMessage[]>('anonymous_thread_messages', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      thread_id: lookup.thread.id,
      sender: 'user',
      body,
    }),
  })

  if (!insertRes.ok || !insertRes.data?.[0]) {
    return { ok: false, reason: insertRes.ok ? 'failed' : insertRes.reason }
  }

  await supabaseRest(`anonymous_threads?id=eq.${encodeURIComponent(lookup.thread.id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'new' }),
  })

  const refreshed = await getAnonymousThreadByToken(rawToken)
  if (!refreshed.ok || !refreshed.thread) {
    return {
      ok: true,
      thread: {
        ...lookup.thread,
        status: 'new',
        messages: [...lookup.thread.messages, insertRes.data[0]],
      },
    }
  }

  return { ok: true, thread: refreshed.thread }
}

export type StudioThreadsLoadFailure = {
  ok: false
  reason: 'not_configured' | 'failed'
  status: number
}

export function studioThreadsLoadErrorMessage(error: StudioThreadsLoadFailure): string {
  if (error.reason === 'not_configured') {
    return 'Supabase server configuration is incomplete.'
  }
  if (error.status === 401 || error.status === 403) {
    return 'Supabase denied access. Check the service-role key and table grants.'
  }
  if (error.status === 400 || error.status === 404) {
    return 'Supabase could not find the expected database schema. Apply the migrations and reload the schema cache.'
  }
  if (error.status === 0 || error.status >= 500) {
    return 'Supabase is temporarily unavailable. Please try again after maintenance.'
  }
  return `Could not load conversations from Supabase (HTTP ${error.status}).`
}

export async function listStudioThreads(): Promise<
  { ok: true; threads: ThreadWithMessages[] } | StudioThreadsLoadFailure
> {
  const nowIso = new Date().toISOString()
  const threadsRes = await supabaseRest<AnonymousThread[]>(
    `anonymous_threads?expires_at=gt.${encodeURIComponent(nowIso)}&select=id,user_id,topic,reply_contact,status,created_at,last_activity_at,expires_at&order=last_activity_at.desc&limit=100`,
  )

  if (!threadsRes.ok) {
    return { ok: false, reason: threadsRes.reason, status: threadsRes.status }
  }

  const threads = threadsRes.data ?? []
  if (threads.length === 0) {
    return { ok: true, threads: [] }
  }

  const ids = threads.map((t) => t.id).join(',')
  const messagesRes = await supabaseRest<ThreadMessage[]>(
    `anonymous_thread_messages?thread_id=in.(${ids})&select=id,thread_id,sender,body,created_at&order=created_at.asc`,
  )

  if (!messagesRes.ok) {
    return { ok: false, reason: messagesRes.reason, status: messagesRes.status }
  }

  const byThread = new Map<string, ThreadMessage[]>()
  for (const msg of messagesRes.data ?? []) {
    const existing = byThread.get(msg.thread_id)
    if (existing) {
      existing.push(msg)
    } else {
      byThread.set(msg.thread_id, [msg])
    }
  }

  return {
    ok: true,
    threads: threads.map((t) => ({ ...t, messages: byThread.get(t.id) ?? [] })),
  }
}

export async function replyAsStudioAdmin(
  threadId: string,
  body: string,
): Promise<{ ok: true; message: ThreadMessage } | { ok: false; reason: 'not_configured' | 'failed' }> {
  const insertRes = await supabaseRest<ThreadMessage[]>('anonymous_thread_messages', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      thread_id: threadId,
      sender: 'admin',
      body,
    }),
  })

  if (!insertRes.ok || !insertRes.data?.[0]) {
    return { ok: false, reason: insertRes.ok ? 'failed' : insertRes.reason }
  }

  await supabaseRest(`anonymous_threads?id=eq.${encodeURIComponent(threadId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'replied' }),
  })

  return { ok: true, message: insertRes.data[0] }
}

export async function updateStudioThreadStatus(
  threadId: string,
  status: ThreadStatus,
): Promise<{ ok: true } | { ok: false; reason: 'not_configured' | 'failed' }> {
  const res = await supabaseRest(`anonymous_threads?id=eq.${encodeURIComponent(threadId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

  return res.ok ? { ok: true } : { ok: false, reason: res.reason }
}

export async function deleteStudioThread(
  threadId: string,
): Promise<{ ok: true } | { ok: false; reason: 'not_configured' | 'failed' }> {
  const res = await supabaseRest(`anonymous_threads?id=eq.${encodeURIComponent(threadId)}`, {
    method: 'DELETE',
  })

  return res.ok ? { ok: true } : { ok: false, reason: res.reason }
}
