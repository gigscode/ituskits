'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import {
  deleteStudioThread,
  listStudioThreads,
  replyAsStudioAdmin,
  studioThreadsLoadErrorMessage,
  updateStudioThreadStatus,
  type ThreadMessage,
  type ThreadStatus,
  type ThreadWithMessages,
} from '@/lib/ask-threads'
import { getStudioAdmin, signInStudioAdmin, signOutStudioAdmin } from '@/lib/studio-auth'
import { ASK_MAX_LENGTH } from '@/lib/ask-options'

const replySchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, 'Write a reply before sending.')
    .max(ASK_MAX_LENGTH, `Reply must be ${ASK_MAX_LENGTH.toLocaleString()} characters or fewer.`),
})

const statusSchema = z.enum(['new', 'replied', 'video_pick', 'closed'])

export async function loginStudioAction(formData: FormData): Promise<{ ok: true } | { ok: false; message: string }> {
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')

  if (!email.trim() || !password) {
    return { ok: false, message: 'Enter both your admin email and password.' }
  }

  const res = await signInStudioAdmin(email, password)
  if (!res.ok) return res

  revalidatePath('/studio')
  return { ok: true }
}

export async function logoutStudioAction(): Promise<void> {
  await signOutStudioAdmin()
  revalidatePath('/studio')
}

export async function refreshStudioThreadsAction(): Promise<
  { ok: true; threads: ThreadWithMessages[] } | { ok: false; message: string }
> {
  const admin = await getStudioAdmin()
  if (!admin) {
    return { ok: false, message: 'Your studio session has expired. Please sign in again.' }
  }

  const res = await listStudioThreads()
  if (!res.ok) {
    return { ok: false, message: studioThreadsLoadErrorMessage(res) }
  }

  return { ok: true, threads: res.threads }
}

export async function sendAdminReplyAction(
  threadId: string,
  formData: FormData,
): Promise<{ ok: true; message: ThreadMessage } | { ok: false; message: string }> {
  const admin = await getStudioAdmin()
  if (!admin) {
    return { ok: false, message: 'Your studio session has expired. Please sign in again.' }
  }

  const parsed = replySchema.safeParse({ body: String(formData.get('body') ?? '') })
  if (!parsed.success) {
    return { ok: false, message: z.flattenError(parsed.error).fieldErrors.body?.[0] ?? 'Invalid reply.' }
  }

  const res = await replyAsStudioAdmin(threadId, parsed.data.body)
  if (!res.ok) {
    return { ok: false, message: 'Could not send reply right now. Please try again.' }
  }

  revalidatePath('/studio')
  return { ok: true, message: res.message }
}

export async function setThreadStatusAction(
  threadId: string,
  rawStatus: ThreadStatus,
): Promise<{ ok: true; status: ThreadStatus } | { ok: false; message: string }> {
  const admin = await getStudioAdmin()
  if (!admin) {
    return { ok: false, message: 'Your studio session has expired. Please sign in again.' }
  }

  const parsed = statusSchema.safeParse(rawStatus)
  if (!parsed.success) {
    return { ok: false, message: 'Invalid status.' }
  }

  const res = await updateStudioThreadStatus(threadId, parsed.data)
  if (!res.ok) {
    return { ok: false, message: 'Could not update thread status.' }
  }

  revalidatePath('/studio')
  return { ok: true, status: parsed.data }
}

export async function removeThreadAction(threadId: string): Promise<{ ok: true } | { ok: false; message: string }> {
  const admin = await getStudioAdmin()
  if (!admin) {
    return { ok: false, message: 'Your studio session has expired. Please sign in again.' }
  }

  const res = await deleteStudioThread(threadId)
  if (!res.ok) {
    return { ok: false, message: 'Could not delete thread.' }
  }

  revalidatePath('/studio')
  return { ok: true }
}
