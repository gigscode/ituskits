'use server'

import { headers } from 'next/headers'
import { z } from 'zod'
import {
  appendUserFollowUp,
  createAnonymousThread,
  getAnonymousThreadByToken,
  normalizeThreadToken,
  type ThreadWithMessages,
} from '@/lib/ask-threads'
import { checkRateLimit, hashRateLimitKey } from '@/lib/rate-limit'
import { askFollowUpSchema, askSchema } from '@/lib/validation'

const ASK_SEND_FAILED_MESSAGE = 'Something went wrong and your message was not sent. Please try again.'
const ASK_RATE_LIMIT_MESSAGE = 'You have sent a lot of messages. Please wait a little and try again.'

export type AskSubmitResult =
  | { status: 'idle' }
  | { status: 'success'; message: string; threadToken: string; thread: ThreadWithMessages }
  | { status: 'error'; message: string; fieldErrors?: Record<string, string[] | undefined> }

export type ThreadLookupItem = {
  token: string
  thread: ThreadWithMessages
}

export type FollowUpResult =
  | { status: 'success'; thread: ThreadWithMessages }
  | { status: 'error'; message: string }

async function checkAskRateLimit(): Promise<boolean> {
  const headerStore = await headers()
  const rawIp =
    headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headerStore.get('x-real-ip')?.trim() ||
    'unknown'

  return checkRateLimit(hashRateLimitKey(rawIp)).allowed
}

export async function submitAnonymousMessage(formData: FormData): Promise<AskSubmitResult> {
  if (String(formData.get('website_url') ?? '') !== '') {
    return { status: 'error', message: ASK_SEND_FAILED_MESSAGE }
  }

  if (!(await checkAskRateLimit())) {
    return { status: 'error', message: ASK_RATE_LIMIT_MESSAGE }
  }

  const parsed = askSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors
    const firstError =
      fieldErrors.message?.[0] ??
      fieldErrors.topic?.[0] ??
      fieldErrors.replyContact?.[0] ??
      fieldErrors.agreed?.[0] ??
      'Please check the highlighted fields.'

    return {
      status: 'error',
      message: firstError,
      fieldErrors,
    }
  }

  const created = await createAnonymousThread(parsed.data)
  if (!created.ok) {
    return { status: 'error', message: ASK_SEND_FAILED_MESSAGE }
  }

  return {
    status: 'success',
    message: 'Your message has been sent. Thank you for trusting me with it.',
    threadToken: created.token,
    thread: created.thread,
  }
}

export async function loadAnonymousThreads(
  rawTokens: string[],
): Promise<{ ok: true; items: ThreadLookupItem[] } | { ok: false; message: string }> {
  const cleanedTokens = Array.from(
    new Set(rawTokens.map(normalizeThreadToken).filter((t) => t.length >= 16)),
  ).slice(0, 10)

  if (cleanedTokens.length === 0) {
    return { ok: true, items: [] }
  }

  const results = await Promise.all(
    cleanedTokens.map(async (token) => {
      const res = await getAnonymousThreadByToken(token)
      return { token, res }
    }),
  )

  const configuredFailed = results.some((r) => !r.res.ok)
  if (configuredFailed) {
    return { ok: false, message: 'Could not load your saved threads right now. Please try again shortly.' }
  }

  const items: ThreadLookupItem[] = []
  for (const entry of results) {
    if (entry.res.ok && entry.res.thread) {
      items.push({ token: entry.token, thread: entry.res.thread })
    }
  }

  items.sort(
    (a, b) => new Date(b.thread.last_activity_at).getTime() - new Date(a.thread.last_activity_at).getTime(),
  )

  return { ok: true, items }
}

export async function sendAnonymousFollowUp(rawToken: string, formData: FormData): Promise<FollowUpResult> {
  if (String(formData.get('website_url') ?? '') !== '') {
    return { status: 'error', message: ASK_SEND_FAILED_MESSAGE }
  }

  if (!(await checkAskRateLimit())) {
    return { status: 'error', message: ASK_RATE_LIMIT_MESSAGE }
  }

  const parsed = askFollowUpSchema.safeParse({ body: formData.get('body') })
  if (!parsed.success) {
    const fieldErrors = z.flattenError(parsed.error).fieldErrors
    return {
      status: 'error',
      message: fieldErrors.body?.[0] ?? 'Please write something before you send.',
    }
  }

  const updated = await appendUserFollowUp(rawToken, parsed.data.body)
  if (!updated.ok) {
    if (updated.reason === 'closed') {
      return { status: 'error', message: 'This thread has been closed. You can start a new anonymous message anytime.' }
    }
    if (updated.reason === 'limit_reached') {
      return {
        status: 'error',
        message: 'You have reached the follow-up limit for this thread. Start a new anonymous message if you need to add more.',
      }
    }
    if (updated.reason === 'not_found') {
      return { status: 'error', message: 'This thread could not be found or has expired after 30 days.' }
    }
    return { status: 'error', message: ASK_SEND_FAILED_MESSAGE }
  }

  return { status: 'success', thread: updated.thread }
}
