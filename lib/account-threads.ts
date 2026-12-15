import { supabaseRest } from '@/lib/supabase-rest'
import {
  THREAD_MAX_USER_MESSAGES,
  type AnonymousThread,
  type ThreadMessage,
  type ThreadWithMessages,
} from '@/lib/ask-threads'

type AccountThreadFailure = 'not_configured' | 'schema_not_ready' | 'failed'

function classifyQueryFailure(result: { status: number; reason: 'not_configured' | 'failed' }): AccountThreadFailure {
  if (result.reason === 'not_configured') return 'not_configured'
  if (result.status === 400 || result.status === 404) return 'schema_not_ready'
  return 'failed'
}

export async function createAccountThread(
  userId: string,
  input: { message: string; topic: string },
): Promise<{ ok: true; thread: ThreadWithMessages } | { ok: false }> {
  const threadRes = await supabaseRest<AnonymousThread[]>('anonymous_threads', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({
      token_hash: null,
      user_id: userId,
      topic: input.topic === '' ? null : input.topic,
      reply_contact: null,
      status: 'new',
    }),
  })

  if (!threadRes.ok || !threadRes.data?.[0]) return { ok: false }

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
    await supabaseRest(
      `anonymous_threads?id=eq.${encodeURIComponent(thread.id)}&user_id=eq.${encodeURIComponent(userId)}`,
      { method: 'DELETE' },
    )
    return { ok: false }
  }

  return { ok: true, thread: { ...thread, messages: [messageRes.data[0]] } }
}

export async function listAccountThreads(
  userId: string,
): Promise<{ ok: true; threads: ThreadWithMessages[] } | { ok: false; reason: AccountThreadFailure }> {
  const nowIso = new Date().toISOString()
  const threadsRes = await supabaseRest<AnonymousThread[]>(
    `anonymous_threads?user_id=eq.${encodeURIComponent(userId)}&expires_at=gt.${encodeURIComponent(nowIso)}&select=id,user_id,topic,reply_contact,status,created_at,last_activity_at,expires_at&order=last_activity_at.desc&limit=100`,
  )

  if (!threadsRes.ok) return { ok: false, reason: classifyQueryFailure(threadsRes) }
  const threads = threadsRes.data ?? []
  if (threads.length === 0) return { ok: true, threads: [] }

  const ids = threads.map((thread) => thread.id).join(',')
  const messagesRes = await supabaseRest<ThreadMessage[]>(
    `anonymous_thread_messages?thread_id=in.(${ids})&select=id,thread_id,sender,body,created_at&order=created_at.asc`,
  )

  if (!messagesRes.ok) return { ok: false, reason: classifyQueryFailure(messagesRes) }

  const messagesByThread = new Map<string, ThreadMessage[]>()
  for (const message of messagesRes.data ?? []) {
    const messages = messagesByThread.get(message.thread_id) ?? []
    messages.push(message)
    messagesByThread.set(message.thread_id, messages)
  }

  return {
    ok: true,
    threads: threads.map((thread) => ({ ...thread, messages: messagesByThread.get(thread.id) ?? [] })),
  }
}

export async function appendAccountFollowUp(
  userId: string,
  threadId: string,
  body: string,
): Promise<
  | { ok: true; thread: ThreadWithMessages }
  | { ok: false; reason: 'not_found' | 'closed' | 'limit_reached' | 'failed' }
> {
  const threadRes = await supabaseRest<AnonymousThread[]>(
    `anonymous_threads?id=eq.${encodeURIComponent(threadId)}&user_id=eq.${encodeURIComponent(userId)}&expires_at=gt.${encodeURIComponent(new Date().toISOString())}&select=id,user_id,topic,reply_contact,status,created_at,last_activity_at,expires_at&limit=1`,
  )

  if (!threadRes.ok) return { ok: false, reason: 'failed' }
  const thread = threadRes.data?.[0]
  if (!thread) return { ok: false, reason: 'not_found' }
  if (thread.status === 'closed') return { ok: false, reason: 'closed' }

  const messagesRes = await supabaseRest<ThreadMessage[]>(
    `anonymous_thread_messages?thread_id=eq.${encodeURIComponent(thread.id)}&select=id,thread_id,sender,body,created_at&order=created_at.asc`,
  )
  if (!messagesRes.ok) return { ok: false, reason: 'failed' }

  const messages = messagesRes.data ?? []
  if (messages.filter((message) => message.sender === 'user').length >= THREAD_MAX_USER_MESSAGES) {
    return { ok: false, reason: 'limit_reached' }
  }

  const insertRes = await supabaseRest<ThreadMessage[]>('anonymous_thread_messages', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ thread_id: thread.id, sender: 'user', body }),
  })
  if (!insertRes.ok || !insertRes.data?.[0]) return { ok: false, reason: 'failed' }

  const statusRes = await supabaseRest(
    `anonymous_threads?id=eq.${encodeURIComponent(thread.id)}&user_id=eq.${encodeURIComponent(userId)}`,
    { method: 'PATCH', body: JSON.stringify({ status: 'new' }) },
  )
  if (!statusRes.ok) return { ok: false, reason: 'failed' }

  const refreshed = await listAccountThreads(userId)
  if (!refreshed.ok) return { ok: false, reason: 'failed' }

  const updatedThread = refreshed.threads.find((item) => item.id === thread.id)
  if (!updatedThread) return { ok: false, reason: 'not_found' }
  return { ok: true, thread: updatedThread }
}
