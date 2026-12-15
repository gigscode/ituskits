'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import {
  createAccountThreadAction,
  loadAccountThreadsAction,
  sendAccountFollowUpAction,
  signOutAccountAction,
} from '@/app/account/actions'
import { HoneypotField } from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'
import { ASK_MAX_LENGTH, askTopicOptions } from '@/lib/ask-options'
import { THREAD_MAX_USER_MESSAGES, type ThreadStatus, type ThreadWithMessages } from '@/lib/ask-threads'
import { cn } from '@/lib/utils'

const topicLabels: Record<string, string> = Object.fromEntries(askTopicOptions.map((option) => [option.value, option.label]))

function formatStamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

function statusLabel(status: ThreadStatus): string {
  return status === 'new' ? 'Sent' : status === 'replied' ? 'Replied' : status === 'closed' ? 'Closed' : 'Video pick'
}

export function AccountInbox({
  email,
  initialThreads,
  initialNotice,
}: {
  email: string
  initialThreads: ThreadWithMessages[]
  initialNotice?: { message: string; tone: 'success' | 'error' } | null
}) {
  const router = useRouter()
  const [threads, setThreads] = useState(initialThreads)
  const [selectedId, setSelectedId] = useState<string | null>(initialThreads[0]?.id ?? null)
  const [isComposing, setIsComposing] = useState(initialThreads.length === 0)
  const [topic, setTopic] = useState('')
  const [draft, setDraft] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const activeThread = threads.find((thread) => thread.id === selectedId) ?? null
  const userMessageCount = activeThread?.messages.filter((message) => message.sender === 'user').length ?? 0
  const canReply = !!activeThread && activeThread.status !== 'closed' && userMessageCount < THREAD_MAX_USER_MESSAGES

  function refreshThreads() {
    startTransition(async () => {
      const result = await loadAccountThreadsAction()
      if (!result.ok) {
        setError(result.message)
        return
      }
      setError(null)
      setThreads(result.threads)
      if (!selectedId || !result.threads.some((thread) => thread.id === selectedId)) {
        setSelectedId(result.threads[0]?.id ?? null)
      }
    })
  }

  function handleSignOut() {
    startTransition(async () => {
      await signOutAccountAction()
      router.refresh()
    })
  }

  function handleNewConversation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result = await createAccountThreadAction(formData)
      if (!result.ok) {
        setError(result.message)
        return
      }
      setError(null)
      setThreads((current) => [result.thread, ...current])
      setSelectedId(result.thread.id)
      setIsComposing(false)
      setDraft('')
      setTopic('')
      setAgreed(false)
    })
  }

  function handleFollowUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeThread) return
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result = await sendAccountFollowUpAction(activeThread.id, formData)
      if (!result.ok) {
        setError(result.message)
        return
      }
      setError(null)
      setThreads((current) => current.map((thread) => (thread.id === result.thread.id ? result.thread : thread)))
      setDraft('')
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Account conversations</p>
          <h1 className="font-display text-3xl font-extrabold">Your messages</h1>
          <p className="mt-1 text-sm text-muted-foreground">Signed in as {email}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={refreshThreads} disabled={isPending} className={cn(buttonVariants({ variant: 'outline' }))}>
            Refresh
          </button>
          <button type="button" onClick={handleSignOut} disabled={isPending} className={cn(buttonVariants({ variant: 'secondary' }))}>
            Sign out
          </button>
        </div>
      </header>

      <p className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
        These conversations are linked to your account and visible to the studio admin. They are deleted 30 days after
        the last activity. For anonymous messages, use the separate <a href="/ask" className="font-semibold underline">anonymous inbox</a>.
      </p>

      {initialNotice ? (
        <p
          role={initialNotice.tone === 'success' ? 'status' : 'alert'}
          aria-live={initialNotice.tone === 'success' ? 'polite' : 'assertive'}
          className={`rounded-xl border p-3 text-sm font-medium ${
            initialNotice.tone === 'success'
              ? 'border-success/40 bg-success/10 text-foreground'
              : 'border-destructive/40 bg-destructive/10 text-destructive'
          }`}
        >
          {initialNotice.message}
        </p>
      ) : null}

      {error ? <p role="alert" className="text-sm font-semibold text-destructive">{error}</p> : null}

      <div className="grid min-h-[560px] overflow-hidden rounded-3xl border border-border bg-card md:grid-cols-[300px_1fr]">
        <aside className="flex flex-col border-b border-border md:border-r md:border-b-0">
          <div className="flex items-center justify-between gap-2 border-b border-border p-3">
            <h2 className="font-display text-lg font-bold">History</h2>
            <button
              type="button"
              onClick={() => {
                setIsComposing(true)
                setError(null)
              }}
              className={cn(buttonVariants({ size: 'sm' }))}
            >
              New conversation
            </button>
          </div>
          <div className="flex max-h-60 flex-col overflow-y-auto p-2 md:max-h-none md:flex-1">
            {threads.length === 0 ? (
              <p className="p-3 text-sm text-muted-foreground">Your conversations will appear here.</p>
            ) : (
              threads.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(thread.id)
                    setIsComposing(false)
                    setError(null)
                  }}
                  className={cn(
                    'flex flex-col gap-1 rounded-xl p-3 text-left transition-colors',
                    selectedId === thread.id && !isComposing ? 'bg-[#F3DFCE]/75' : 'hover:bg-muted/60',
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-2 text-sm font-bold">
                    <span className="truncate">{thread.topic ? topicLabels[thread.topic] ?? 'Conversation' : 'Conversation'}</span>
                    <span className="shrink-0 text-[11px] font-semibold text-muted-foreground">{statusLabel(thread.status)}</span>
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {thread.messages[thread.messages.length - 1]?.body ?? ''}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{formatStamp(thread.last_activity_at)}</span>
                </button>
              ))
            )}
          </div>
        </aside>

        <section className="flex min-h-[420px] flex-col">
          {isComposing ? (
            <form onSubmit={handleNewConversation} className="m-auto flex w-full max-w-2xl flex-col gap-4 p-5 sm:p-8">
              <div>
                <h2 className="font-display text-2xl font-extrabold">Start a conversation</h2>
                <p className="mt-1 text-sm text-muted-foreground">Your message and replies will be saved in this account.</p>
              </div>
              <HoneypotField />
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Topic (optional)
                <select
                  name="topic"
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  className="h-10 rounded-xl border border-input bg-background px-3 font-normal"
                >
                  <option value="">Choose a topic</option>
                  {askTopicOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
              <label htmlFor="account-message" className="text-sm font-semibold">Your message</label>
              <textarea
                id="account-message"
                name="message"
                required
                maxLength={ASK_MAX_LENGTH}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                rows={6}
                className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2 text-base outline-none focus-visible:border-ring"
              />
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="agreed" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} className="mt-1" />
                <span>I understand this is asynchronous pastoral counsel, not an emergency service.</span>
              </label>
              <button type="submit" disabled={isPending} className={cn(buttonVariants({ size: 'lg' }), 'font-bold')}>
                {isPending ? 'Sending...' : 'Send message'}
              </button>
            </form>
          ) : activeThread ? (
            <>
              <div className="border-b border-border p-4">
                <h2 className="font-display text-xl font-extrabold">
                  {activeThread.topic ? topicLabels[activeThread.topic] ?? 'Conversation' : 'Conversation'}
                </h2>
                <p className="text-xs text-muted-foreground">Started {formatStamp(activeThread.created_at)}</p>
              </div>
              <ol className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 sm:p-6">
                {activeThread.messages.map((message) => (
                  <li
                    key={message.id}
                    className={cn(
                      'max-w-[88%] rounded-2xl p-4',
                      message.sender === 'admin'
                        ? 'self-end bg-foreground text-background'
                        : 'self-start border border-border bg-background text-foreground',
                    )}
                  >
                    <p className="mb-1 text-xs font-bold">{message.sender === 'admin' ? 'Studio' : 'You'}</p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.body}</p>
                    <p className="mt-2 text-right text-[11px] opacity-70">{formatStamp(message.created_at)}</p>
                  </li>
                ))}
              </ol>
              {canReply ? (
                <form onSubmit={handleFollowUp} className="flex flex-col gap-2 border-t border-border p-3 sm:p-4">
                  <p className="text-xs text-muted-foreground">
                    {THREAD_MAX_USER_MESSAGES - userMessageCount} follow-ups left. Your first message counts toward the {THREAD_MAX_USER_MESSAGES}-message limit.
                  </p>
                  <div className="flex gap-2">
                    <HoneypotField />
                    <textarea
                      name="body"
                      required
                      maxLength={ASK_MAX_LENGTH}
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      rows={2}
                      placeholder="Write a follow-up"
                      aria-label="Write a follow-up"
                      className="min-h-11 flex-1 resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring"
                    />
                    <button type="submit" disabled={isPending} aria-label="Send follow-up" className={cn(buttonVariants({ size: 'icon' }), 'size-11')}>
                      {isPending ? '...' : 'Send'}
                    </button>
                  </div>
                </form>
              ) : (
                <p className="border-t border-border p-4 text-sm text-muted-foreground">
                  {activeThread.status === 'closed' ? 'This conversation is closed.' : 'You have reached the follow-up limit.'}
                </p>
              )}
            </>
          ) : (
            <div className="m-auto p-8 text-center text-sm text-muted-foreground">Select a conversation or start a new one.</div>
          )}
        </section>
      </div>
    </div>
  )
}
