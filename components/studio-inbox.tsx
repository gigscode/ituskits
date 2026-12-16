'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import {
  logoutStudioAction,
  refreshStudioThreadsAction,
  removeThreadAction,
  sendAdminReplyAction,
  setThreadStatusAction,
} from '@/app/actions/studio'
import { buttonVariants } from '@/components/ui/button'
import { ASK_MAX_LENGTH, askTopicOptions } from '@/lib/ask-options'
import type { ThreadStatus, ThreadWithMessages } from '@/lib/ask-threads'
import { cn } from '@/lib/utils'

const statusMeta: Record<ThreadStatus, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-[#E86A58] text-[#FAF5EE]' },
  replied: { label: 'Replied', className: 'bg-[#CFEFE0] text-[#173A2B]' },
  video_pick: { label: 'Video pick', className: 'bg-[#FFBA38] text-[#2C1A12]' },
  closed: { label: 'Closed', className: 'bg-muted text-muted-foreground' },
}

const topicLabels: Record<string, string> = Object.fromEntries(askTopicOptions.map((o) => [o.value, o.label]))

function formatStamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Africa/Lagos',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

function daysUntilExpiry(expiresAt: string): number {
  const diff = new Date(expiresAt).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

function buildContactHref(contact: string): { label: string; href: string } | null {
  const trimmed = contact.trim()
  if (trimmed.includes('@')) {
    return { label: 'Email directly', href: `mailto:${trimmed}` }
  }
  const digits = trimmed.replace(/\D/g, '')
  if (digits.length >= 7) {
    return { label: 'Open WhatsApp', href: `https://wa.me/${digits}` }
  }
  return null
}

type StudioInboxProps = {
  adminEmail: string
  initialThreads: ThreadWithMessages[]
  loadError?: string | null
}

export function StudioInbox({ adminEmail, initialThreads, loadError = null }: StudioInboxProps) {
  const router = useRouter()
  const [threads, setThreads] = useState<ThreadWithMessages[]>(initialThreads)
  const [selectedId, setSelectedId] = useState<string | null>(initialThreads[0]?.id ?? null)
  const [statusFilter, setStatusFilter] = useState<'all' | ThreadStatus>('all')
  const [topicFilter, setTopicFilter] = useState<string>('all')
  const [replyText, setReplyText] = useState('')
  const [actionError, setActionError] = useState<string | null>(loadError)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [isRefreshing, startRefresh] = useTransition()
  const [isMutating, startMutation] = useTransition()

  const filteredThreads = threads.filter((thread) => {
    if (statusFilter !== 'all' && thread.status !== statusFilter) return false
    if (topicFilter !== 'all' && (thread.topic ?? 'none') !== topicFilter) return false
    return true
  })

  const activeThread =
    filteredThreads.find((t) => t.id === selectedId) ?? filteredThreads[0] ?? null

  function handleRefresh() {
    startRefresh(async () => {
      const res = await refreshStudioThreadsAction()
      if (!res.ok) {
        setActionError(res.message)
        return
      }
      setActionError(null)
      setThreads(res.threads)
    })
  }

  function handleLogout() {
    startMutation(async () => {
      await logoutStudioAction()
      router.refresh()
    })
  }

  function handleSendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeThread) return
    const formData = new FormData(event.currentTarget)

    startMutation(async () => {
      const res = await sendAdminReplyAction(activeThread.id, formData)
      if (!res.ok) {
        setActionError(res.message)
        return
      }
      setActionError(null)
      setReplyText('')
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                status: 'replied',
                last_activity_at: res.message.created_at,
                messages: [...t.messages, res.message],
              }
            : t,
        ),
      )
    })
  }

  function handleStatusChange(threadId: string, nextStatus: ThreadStatus) {
    startMutation(async () => {
      const res = await setThreadStatusAction(threadId, nextStatus)
      if (!res.ok) {
        setActionError(res.message)
        return
      }
      setActionError(null)
      setThreads((prev) => prev.map((t) => (t.id === threadId ? { ...t, status: res.status } : t)))
    })
  }

  function handleDelete(threadId: string) {
    startMutation(async () => {
      const res = await removeThreadAction(threadId)
      if (!res.ok) {
        setActionError(res.message)
        return
      }
      setActionError(null)
      setConfirmDeleteId(null)
      setThreads((prev) => prev.filter((t) => t.id !== threadId))
      if (selectedId === threadId) setSelectedId(null)
    })
  }

  const contactLink = activeThread?.reply_contact ? buildContactHref(activeThread.reply_contact) : null

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Private studio</p>
          <h1 className="font-display text-3xl font-extrabold sm:text-4xl">Message Inbox</h1>
          <p className="text-sm text-muted-foreground">Signed in as {adminEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={cn(buttonVariants({ variant: 'outline' }), 'font-semibold')}
          >
            {isRefreshing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isMutating}
            className={cn(buttonVariants({ variant: 'secondary' }), 'font-semibold')}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(['all', 'new', 'replied', 'video_pick', 'closed'] as const).map((status) => {
            const count =
              status === 'all' ? threads.length : threads.filter((t) => t.status === status).length
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-sm font-bold transition-colors',
                  statusFilter === status
                    ? 'bg-foreground text-background'
                    : 'border border-border bg-card text-foreground hover:bg-muted',
                )}
              >
                {status === 'all' ? 'All' : statusMeta[status].label} ({count})
              </button>
            )
          })}
        </div>

        <select
          aria-label="Filter by topic"
          value={topicFilter}
          onChange={(event) => setTopicFilter(event.target.value)}
          className="rounded-md border border-input bg-card px-3.5 py-2 text-sm font-medium text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="all">All topics</option>
          {askTopicOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
          <option value="none">No topic chosen</option>
        </select>
      </div>

      {actionError ? (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm font-medium text-destructive">
          {actionError}
        </p>
      ) : null}

      {filteredThreads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-display text-2xl font-bold">No threads match this filter</p>
          <p className="mt-2 text-base text-muted-foreground">
            New anonymous messages from /ask will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <ul className="flex max-h-[680px] flex-col gap-3 overflow-y-auto pr-1">
            {filteredThreads.map((thread) => {
              const latestMsg = thread.messages[thread.messages.length - 1]
              const badge = statusMeta[thread.status]
              const isSelected = activeThread?.id === thread.id
              return (
                <li key={thread.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(thread.id)
                      setConfirmDeleteId(null)
                      setActionError(null)
                    }}
                    className={cn(
                      'flex w-full flex-col gap-2 rounded-2xl border p-4 text-left transition-all',
                      isSelected
                        ? 'border-foreground bg-card shadow-md'
                        : 'border-border bg-card/70 hover:border-foreground/50 hover:bg-card',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold', badge.className)}>
                        {badge.label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatStamp(thread.last_activity_at)}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-base font-medium text-foreground">
                      {latestMsg?.body ?? 'Empty message'}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>{thread.topic ? topicLabels[thread.topic] ?? thread.topic : 'General'}</span>
                      <span>
                        {thread.messages.length} msg · {daysUntilExpiry(thread.expires_at)}d left
                      </span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>

          {activeThread ? (
            <section
              aria-label="Selected thread"
              className="flex flex-col gap-6 rounded-[28px_14px_30px_16px] border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn('rounded-full px-3 py-1 text-xs font-bold', statusMeta[activeThread.status].className)}>
                    {statusMeta[activeThread.status].label}
                  </span>
                  {activeThread.topic ? (
                    <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold">
                      {topicLabels[activeThread.topic] ?? activeThread.topic}
                    </span>
                  ) : null}
                  <span className="text-xs text-muted-foreground">
                    Deletes in {daysUntilExpiry(activeThread.expires_at)} days
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() =>
                      handleStatusChange(
                        activeThread.id,
                        activeThread.status === 'video_pick' ? 'replied' : 'video_pick',
                      )
                    }
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'font-semibold')}
                  >
                    {activeThread.status === 'video_pick' ? 'Unmark video pick' : 'Video pick'}
                  </button>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() =>
                      handleStatusChange(
                        activeThread.id,
                        activeThread.status === 'closed' ? 'new' : 'closed',
                      )
                    }
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'font-semibold')}
                  >
                    {activeThread.status === 'closed' ? 'Reopen' : 'Close thread'}
                  </button>
                  {confirmDeleteId === activeThread.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleDelete(activeThread.id)}
                        className={cn(buttonVariants({ variant: 'destructive', size: 'sm' }), 'font-bold')}
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(activeThread.id)}
                      className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'text-destructive hover:text-destructive')}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {activeThread.reply_contact ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Optional personal reply contact
                    </p>
                    <p className="text-base font-semibold text-foreground">{activeThread.reply_contact}</p>
                  </div>
                  {contactLink ? (
                    <a
                      href={contactLink.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'font-semibold')}
                    >
                      {contactLink.label}
                    </a>
                  ) : null}
                </div>
              ) : null}

              <ul className="flex flex-col gap-4">
                {activeThread.messages.map((msg) => {
                  const isAdmin = msg.sender === 'admin'
                  return (
                    <li
                      key={msg.id}
                      className={cn(
                        'flex max-w-[90%] flex-col gap-1.5 rounded-2xl p-4',
                        isAdmin
                          ? 'self-end bg-foreground text-background'
                          : 'self-start border border-border bg-background text-foreground',
                      )}
                    >
                      <div className="flex items-center justify-between gap-4 text-xs font-bold tracking-wider uppercase opacity-75">
                        <span>
                          {isAdmin ? 'Itu - Wisdom (You)' : activeThread.user_id ? 'Account user' : 'Anonymous sender'}
                        </span>
                        <span>{formatStamp(msg.created_at)}</span>
                      </div>
                      <p className="whitespace-pre-wrap text-base leading-relaxed">{msg.body}</p>
                    </li>
                  )
                })}
              </ul>

              <form onSubmit={handleSendReply} className="flex flex-col gap-3 border-t border-border pt-4">
                <label htmlFor="studio-reply-body" className="text-sm font-semibold text-foreground">
                  Reply in-app (sender sees this in their conversation history)
                </label>
                <textarea
                  id="studio-reply-body"
                  name="body"
                  rows={4}
                  maxLength={ASK_MAX_LENGTH}
                  value={replyText}
                  onChange={(event) => setReplyText(event.target.value)}
                  placeholder="Write your encouragement and honest guidance..."
                  className="block w-full resize-y rounded-md border border-input bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    {(ASK_MAX_LENGTH - replyText.length).toLocaleString('en-NG')} characters left
                  </span>
                  <button
                    type="submit"
                    disabled={isMutating}
                    className={cn(buttonVariants({ size: 'lg' }), 'px-6 font-bold')}
                  >
                    {isMutating ? 'Sending...' : 'Send in-app reply'}
                  </button>
                </div>
              </form>
            </section>
          ) : null}
        </div>
      )}
    </div>
  )
}
