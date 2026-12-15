'use client'

import { useEffect, useState, useTransition, type FormEvent } from 'react'
import { loadAnonymousThreads, sendAnonymousFollowUp, type ThreadLookupItem } from '@/app/actions/ask'
import { AskForm } from '@/components/ask-form'
import { HoneypotField } from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'
import { ASK_MAX_LENGTH, askTopicOptions } from '@/lib/ask-options'
import { THREAD_MAX_USER_MESSAGES, type ThreadStatus, type ThreadWithMessages } from '@/lib/ask-threads'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'ituskits_ask_tokens'

const statusLabels: Record<ThreadStatus, { label: string; className: string }> = {
  new: { label: 'Waiting for reply', className: 'bg-[#F3DFCE] text-[#2C1A12]' },
  replied: { label: 'Reply from Itu', className: 'bg-[#CFEFE0] text-[#173A2B]' },
  video_pick: { label: 'Selected for video', className: 'bg-[#FFBA38] text-[#2C1A12]' },
  closed: { label: 'Closed', className: 'bg-muted text-muted-foreground' },
}

const topicMap: Record<string, string> = Object.fromEntries(askTopicOptions.map((o) => [o.value, o.label]))

function readStoredTokens(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function writeStoredTokens(tokens: string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(new Set(tokens)).slice(0, 10)))
  } catch {
    // Ignore storage errors in private browsing modes.
  }
}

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

export function AskInbox() {
  const [activeTab, setActiveTab] = useState<'send' | 'replies'>('send')
  const [items, setItems] = useState<ThreadLookupItem[]>([])
  const [selectedToken, setSelectedToken] = useState<string | null>(null)
  const [codeInput, setCodeInput] = useState('')
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [followUpText, setFollowUpText] = useState('')
  const [followUpError, setFollowUpError] = useState<string | null>(null)
  const [isLoadingThreads, startLoadingTransition] = useTransition()
  const [isSendingFollowUp, startFollowUpTransition] = useTransition()

  function refreshTokens(tokens: string[], selectFirst = false) {
    if (tokens.length === 0) return
    startLoadingTransition(async () => {
      const res = await loadAnonymousThreads(tokens)
      if (!res.ok) {
        setLookupError(res.message)
        return
      }
      setLookupError(null)
      setItems(res.items)
      writeStoredTokens(res.items.map((item) => item.token))
      if (selectFirst && res.items[0]) {
        setSelectedToken(res.items[0].token)
      } else if (res.items.length > 0 && (!selectedToken || !res.items.some((i) => i.token === selectedToken))) {
        setSelectedToken(res.items[0].token)
      }
    })
  }

  useEffect(() => {
    const stored = readStoredTokens()
    const params = new URLSearchParams(window.location.search)
    const urlCode = params.get('code')?.trim() ?? ''

    if (urlCode) {
      const merged = [urlCode, ...stored]
      writeStoredTokens(merged)
      setActiveTab('replies')
      window.history.replaceState(null, '', '/ask')
      refreshTokens(merged, true)
      return
    }

    if (stored.length > 0) {
      refreshTokens(stored, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleThreadCreated(token: string, thread: ThreadWithMessages) {
    const updatedTokens = [token, ...readStoredTokens()]
    writeStoredTokens(updatedTokens)
    setItems((prev) => [{ token, thread }, ...prev.filter((item) => item.token !== token)])
    setSelectedToken(token)
  }

  function handleLookupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = codeInput.trim()
    if (!trimmed) {
      setLookupError('Enter your private thread code to open your replies.')
      return
    }

    startLoadingTransition(async () => {
      const res = await loadAnonymousThreads([trimmed, ...readStoredTokens()])
      if (!res.ok) {
        setLookupError(res.message)
        return
      }

      const found = res.items.find((item) => item.token === trimmed.toLowerCase().replace(/[^a-z0-9-]/g, ''))
      if (!found) {
        setLookupError('No active thread matched that code. Threads are deleted after 30 days.')
        return
      }

      setLookupError(null)
      setCodeInput('')
      setItems(res.items)
      writeStoredTokens(res.items.map((item) => item.token))
      setSelectedToken(found.token)
    })
  }

  function handleFollowUpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedItem) return
    const formData = new FormData(event.currentTarget)

    startFollowUpTransition(async () => {
      const res = await sendAnonymousFollowUp(selectedItem.token, formData)
      if (res.status === 'error') {
        setFollowUpError(res.message)
        return
      }

      setFollowUpError(null)
      setFollowUpText('')
      setItems((prev) =>
        prev.map((item) => (item.token === selectedItem.token ? { ...item, thread: res.thread } : item)),
      )
    })
  }

  const selectedItem = items.find((item) => item.token === selectedToken) ?? items[0] ?? null
  const replyCount = items.reduce(
    (sum, item) => sum + item.thread.messages.filter((m) => m.sender === 'admin').length,
    0,
  )
  const userMessageCount = selectedItem
    ? selectedItem.thread.messages.filter((m) => m.sender === 'user').length
    : 0
  const canReply =
    selectedItem !== null &&
    selectedItem.thread.status !== 'closed' &&
    userMessageCount < THREAD_MAX_USER_MESSAGES

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Anonymous inbox views" className="flex flex-wrap gap-2 border-b border-border pb-4">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'send'}
          onClick={() => setActiveTab('send')}
          className={cn(
            'rounded-full px-5 py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            activeTab === 'send'
              ? 'bg-foreground text-background'
              : 'border border-border bg-background text-foreground hover:bg-muted',
          )}
        >
          Send a message
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'replies'}
          onClick={() => {
            setActiveTab('replies')
            const stored = readStoredTokens()
            if (stored.length > 0) refreshTokens(stored)
          }}
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            activeTab === 'replies'
              ? 'bg-foreground text-background'
              : 'border border-border bg-background text-foreground hover:bg-muted',
          )}
        >
          <span>My replies</span>
          {items.length > 0 ? (
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-xs font-extrabold',
                replyCount > 0 ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground',
              )}
            >
              {replyCount > 0 ? `${replyCount} new` : items.length}
            </span>
          ) : null}
        </button>
      </div>

      {activeTab === 'send' ? (
        <AskForm onThreadCreated={handleThreadCreated} onViewReplies={() => setActiveTab('replies')} />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 sm:p-5">
            <p className="text-sm font-semibold text-foreground">
              Replies are checked and written asynchronously when time allows. This is not live crisis support.
            </p>
            <form onSubmit={handleLookupSubmit} className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="thread-code-lookup" className="sr-only">
                Open thread with backup code
              </label>
              <input
                id="thread-code-lookup"
                type="text"
                value={codeInput}
                onChange={(event) => setCodeInput(event.target.value)}
                placeholder="Have a backup code? Paste e.g. 7f3a-9c12-4b8e-d105"
                className="flex-1 rounded-md border border-input bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <button
                type="submit"
                disabled={isLoadingThreads}
                className={cn(buttonVariants({ variant: 'outline' }), 'shrink-0 px-4 text-sm font-semibold')}
              >
                {isLoadingThreads ? 'Checking...' : 'Open thread'}
              </button>
            </form>
            {lookupError ? <p className="text-sm font-medium text-destructive">{lookupError}</p> : null}
          </div>

          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-background p-6 text-center">
              <p className="font-display text-xl font-bold text-foreground">No saved threads on this device yet</p>
              <p className="mt-2 text-base text-muted-foreground">
                Send an anonymous message or paste your backup code above to check for replies.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {items.length > 1 ? (
                <div className="flex flex-wrap gap-2">
                  {items.map((item) => {
                    const firstLine = item.thread.messages[0]?.body ?? 'Message'
                    const badge = statusLabels[item.thread.status]
                    return (
                      <button
                        key={item.token}
                        type="button"
                        onClick={() => {
                          setSelectedToken(item.token)
                          setFollowUpError(null)
                        }}
                        className={cn(
                          'flex items-center gap-2 rounded-xl border px-3.5 py-2 text-left text-sm transition-colors',
                          selectedItem?.token === item.token
                            ? 'border-foreground bg-secondary font-semibold'
                            : 'border-border bg-background hover:bg-muted',
                        )}
                      >
                        <span className="max-w-44 truncate">{firstLine}</span>
                        <span className={cn('rounded-full px-2 py-0.5 text-xs font-bold', badge.className)}>
                          {badge.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : null}

              {selectedItem ? (
                <div className="flex flex-col gap-5 rounded-2xl border border-border bg-background p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'rounded-full px-3 py-1 text-xs font-bold',
                          statusLabels[selectedItem.thread.status].className,
                        )}
                      >
                        {statusLabels[selectedItem.thread.status].label}
                      </span>
                      {selectedItem.thread.topic ? (
                        <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground/80">
                          {topicMap[selectedItem.thread.topic] ?? selectedItem.thread.topic}
                        </span>
                      ) : null}
                    </div>
                    <code className="text-xs font-semibold text-muted-foreground">Code: {selectedItem.token}</code>
                  </div>

                  <ul className="flex flex-col gap-4">
                    {selectedItem.thread.messages.map((msg) => {
                      const isAdmin = msg.sender === 'admin'
                      return (
                        <li
                          key={msg.id}
                          className={cn(
                            'flex max-w-[90%] flex-col gap-1.5 rounded-2xl p-4',
                            isAdmin
                              ? 'self-start border border-border bg-[#FFBA38]/25 text-foreground'
                              : 'self-end bg-foreground text-background',
                          )}
                        >
                          <div className="flex items-center justify-between gap-4 text-xs font-bold tracking-wider uppercase opacity-75">
                            <span>{isAdmin ? 'Itu - Wisdom' : 'You'}</span>
                            <span>{formatStamp(msg.created_at)}</span>
                          </div>
                          <p className="whitespace-pre-wrap text-base leading-relaxed">{msg.body}</p>
                        </li>
                      )
                    })}
                  </ul>

                  {canReply ? (
                    <form onSubmit={handleFollowUpSubmit} className="flex flex-col gap-3 border-t border-border pt-4">
                      <label htmlFor="ask-followup" className="text-sm font-semibold text-foreground">
                        Add a follow-up ({THREAD_MAX_USER_MESSAGES - userMessageCount} left in this thread)
                      </label>
                      <textarea
                        id="ask-followup"
                        name="body"
                        rows={3}
                        maxLength={ASK_MAX_LENGTH}
                        value={followUpText}
                        onChange={(event) => setFollowUpText(event.target.value)}
                        placeholder="Write a follow-up note..."
                        className="block w-full resize-y rounded-md border border-input bg-card px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      />
                      <HoneypotField />
                      {followUpError ? <p className="text-sm font-medium text-destructive">{followUpError}</p> : null}
                      <div>
                        <button
                          type="submit"
                          disabled={isSendingFollowUp}
                          className={cn(buttonVariants({ size: 'default' }), 'px-5 font-semibold')}
                        >
                          {isSendingFollowUp ? 'Sending...' : 'Send follow-up'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p className="border-t border-border pt-4 text-sm text-muted-foreground">
                      {selectedItem.thread.status === 'closed'
                        ? 'This thread is closed. You can start a new anonymous message anytime.'
                        : 'You have reached the follow-up limit for this thread. Start a new anonymous message if needed.'}
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
