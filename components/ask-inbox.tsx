'use client'

import {
  ArrowLeft,
  Check,
  CheckCheck,
  ChevronRight,
  Clock,
  Copy,
  Info,
  KeyRound,
  Lock,
  MessageSquarePlus,
  Plus,
  SendHorizontal,
  X,
} from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import {
  loadAnonymousThreads,
  sendAnonymousFollowUp,
  submitAnonymousMessage,
  type ThreadLookupItem,
} from '@/app/actions/ask'
import { HoneypotField } from '@/components/form-fields'
import { ASK_MAX_LENGTH, askTopicOptions } from '@/lib/ask-options'
import { THREAD_MAX_USER_MESSAGES, type ThreadMessage, type ThreadStatus } from '@/lib/ask-threads'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'ituskits_ask_tokens'

const statusMeta: Record<ThreadStatus, { label: string; dotClassName: string; badgeClassName: string }> = {
  new: {
    label: 'Sent',
    dotClassName: 'bg-[#E86A58]',
    badgeClassName: 'bg-[#F3DFCE] text-[#2C1A12]',
  },
  replied: {
    label: 'Replied',
    dotClassName: 'bg-[#3DA872]',
    badgeClassName: 'bg-[#CFEFE0] text-[#173A2B]',
  },
  video_pick: {
    label: 'Video pick',
    dotClassName: 'bg-[#FFBA38]',
    badgeClassName: 'bg-[#FFBA38]/40 text-[#2C1A12]',
  },
  closed: {
    label: 'Closed',
    dotClassName: 'bg-muted-foreground',
    badgeClassName: 'bg-muted text-muted-foreground',
  },
}

const topicMap: Record<string, string> = Object.fromEntries(askTopicOptions.map((o) => [o.value, o.label]))

type DisplayMessage = ThreadMessage & {
  pending?: boolean
}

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

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-NG', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

function formatDateLabel(iso: string): string {
  try {
    const date = new Date(iso)
    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)

    if (date.toDateString() === today.toDateString()) return 'Today'
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'

    return new Intl.DateTimeFormat('en-NG', {
      month: 'short',
      day: 'numeric',
    }).format(date)
  } catch {
    return ''
  }
}

export function AskInbox() {
  const [items, setItems] = useState<ThreadLookupItem[]>([])
  const [mobileScreen, setMobileScreen] = useState<'list' | 'chat'>('chat')
  const [mode, setMode] = useState<'new' | 'thread'>('new')
  const [selectedToken, setSelectedToken] = useState<string | null>(null)
  const [justSentToken, setJustSentToken] = useState<string | null>(null)

  // Composer state
  const [draftText, setDraftText] = useState('')
  const [selectedTopic, setSelectedTopic] = useState('')
  const [replyContact, setReplyContact] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [composerError, setComposerError] = useState<string | null>(null)
  const [optimisticMsg, setOptimisticMsg] = useState<DisplayMessage | null>(null)

  // Sheets & drawers
  const [showAttachSheet, setShowAttachSheet] = useState(false)
  const [showInfoSheet, setShowInfoSheet] = useState(false)
  const [showCodeModal, setShowCodeModal] = useState(false)

  // Backup code lookup
  const [codeInput, setCodeInput] = useState('')
  const [lookupError, setLookupError] = useState<string | null>(null)
  const [copiedToken, setCopiedToken] = useState<string | null>(null)

  const [isLoadingThreads, startLoadingTransition] = useTransition()
  const [isSubmitting, startSubmitTransition] = useTransition()

  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function autoResizeTextarea(el: HTMLTextAreaElement | null) {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`
  }

  function scrollChatToBottom() {
    const el = scrollContainerRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }

  function refreshTokens(tokens: string[], openLatest = false) {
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
      if (openLatest && res.items[0]) {
        setSelectedToken(res.items[0].token)
        setMode('thread')
        setMobileScreen('chat')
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
      window.history.replaceState(null, '', '/ask')
      refreshTokens(merged, true)
      return
    }

    if (stored.length > 0) {
      refreshTokens(stored, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Refresh silently when returning to the PWA/tab so replies appear immediately.
  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState !== 'visible') return
      const stored = readStoredTokens()
      if (stored.length > 0) {
        refreshTokens(stored, false)
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('focus', handleVisibility)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('focus', handleVisibility)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const activeItem = useMemo(() => {
    if (mode !== 'thread') return null
    return items.find((item) => item.token === selectedToken) ?? items[0] ?? null
  }, [mode, items, selectedToken])

  const renderedMessages: DisplayMessage[] = useMemo(() => {
    const base = activeItem?.thread.messages ?? []
    return optimisticMsg ? [...base, optimisticMsg] : base
  }, [activeItem, optimisticMsg])

  useEffect(() => {
    scrollChatToBottom()
  }, [mode, selectedToken, renderedMessages.length, justSentToken])

  function startNewChat() {
    setMode('new')
    setSelectedToken(null)
    setComposerError(null)
    setDraftText('')
    setShowAttachSheet(false)
    setMobileScreen('chat')
    requestAnimationFrame(() => autoResizeTextarea(textareaRef.current))
  }

  function openThread(token: string) {
    setMode('thread')
    setSelectedToken(token)
    setComposerError(null)
    setDraftText('')
    setShowAttachSheet(false)
    setMobileScreen('chat')
    requestAnimationFrame(() => autoResizeTextarea(textareaRef.current))
  }

  async function copyCode(token: string) {
    try {
      await navigator.clipboard.writeText(token)
      setCopiedToken(token)
      setTimeout(() => setCopiedToken((current) => (current === token ? null : current)), 2200)
    } catch {
      setCopiedToken(null)
    }
  }

  function handleSendSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return

    const form = event.currentTarget
    const formData = new FormData(form)

    if (mode === 'new') {
      const trimmed = draftText.trim()
      if (!trimmed) {
        setComposerError('Please write something before you send.')
        return
      }
      if (!agreed) {
        setComposerError('Please tick the box to continue.')
        return
      }

      const tempMessage: DisplayMessage = {
        id: 'optimistic-new',
        thread_id: 'optimistic',
        sender: 'user',
        body: trimmed,
        created_at: new Date().toISOString(),
        pending: true,
      }
      setOptimisticMsg(tempMessage)
      setComposerError(null)

      startSubmitTransition(async () => {
        const res = await submitAnonymousMessage(formData)
        setOptimisticMsg(null)
        if (res.status === 'error') {
          setComposerError(res.message)
          return
        }
        if (res.status === 'success') {
          setDraftText('')
          setSelectedTopic('')
          setReplyContact('')
          setShowAttachSheet(false)
          requestAnimationFrame(() => autoResizeTextarea(textareaRef.current))

          const updatedTokens = [res.threadToken, ...readStoredTokens()]
          writeStoredTokens(updatedTokens)
          setItems((prev) => [{ token: res.threadToken, thread: res.thread }, ...prev])
          setSelectedToken(res.threadToken)
          setJustSentToken(res.threadToken)
          setMode('thread')
        }
      })
      return
    }

    if (!activeItem) return
    const trimmed = draftText.trim()
    if (!trimmed) {
      setComposerError('Please write something before you send.')
      return
    }

    const tempFollowUp: DisplayMessage = {
      id: `optimistic-${Date.now()}`,
      thread_id: activeItem.thread.id,
      sender: 'user',
      body: trimmed,
      created_at: new Date().toISOString(),
      pending: true,
    }
    setOptimisticMsg(tempFollowUp)
    setComposerError(null)
    setDraftText('')
    requestAnimationFrame(() => autoResizeTextarea(textareaRef.current))

    startSubmitTransition(async () => {
      const res = await sendAnonymousFollowUp(activeItem.token, formData)
      setOptimisticMsg(null)
      if (res.status === 'error') {
        setDraftText(trimmed)
        setComposerError(res.message)
        return
      }
      setItems((prev) =>
        prev.map((item) => (item.token === activeItem.token ? { ...item, thread: res.thread } : item)),
      )
    })
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends on desktop hardware keyboards; Shift+Enter inserts a newline.
    if (event.key === 'Enter' && !event.shiftKey && typeof window !== 'undefined' && window.innerWidth >= 768) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  function handleLookupSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = codeInput.trim()
    if (!trimmed) {
      setLookupError('Enter your backup code to open a chat.')
      return
    }

    startLoadingTransition(async () => {
      const res = await loadAnonymousThreads([trimmed, ...readStoredTokens()])
      if (!res.ok) {
        setLookupError(res.message)
        return
      }

      const normalized = trimmed.toLowerCase().replace(/[^a-z0-9-]/g, '')
      const found = res.items.find((item) => item.token === normalized)
      if (!found) {
        setLookupError('No active chat matched that code. Threads expire after 30 days.')
        return
      }

      setLookupError(null)
      setCodeInput('')
      setShowCodeModal(false)
      setItems(res.items)
      writeStoredTokens(res.items.map((item) => item.token))
      openThread(found.token)
    })
  }

  useEffect(() => {
    if (!showCodeModal && !showInfoSheet) return
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowCodeModal(false)
        setShowInfoSheet(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showCodeModal, showInfoSheet])

  const remainingChars = ASK_MAX_LENGTH - draftText.length
  const activeUserCount = activeItem
    ? activeItem.thread.messages.filter((m) => m.sender === 'user').length
    : 0
  const canReply =
    mode === 'new' ||
    (activeItem !== null &&
      activeItem.thread.status !== 'closed' &&
      activeUserCount < THREAD_MAX_USER_MESSAGES)

  return (
    <div className="relative flex h-[calc(100dvh-117px)] min-h-[520px] w-full overflow-hidden border-y border-border bg-card shadow-lg sm:h-[calc(100dvh-146px)] sm:max-h-[860px] sm:rounded-[28px] sm:border md:grid md:grid-cols-[310px_1fr] lg:grid-cols-[340px_1fr]">
      {/* LEFT PANE: Conversations Inbox (Full-screen list on mobile when mobileScreen === 'list') */}
      <aside
        aria-label="Conversations"
        className={cn(
          'flex h-full flex-col bg-card md:border-r md:border-border',
          mobileScreen === 'list' ? 'flex w-full' : 'hidden md:flex',
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-foreground">Messages</h2>
            <p className="text-xs text-muted-foreground">Private &amp; anonymous</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowCodeModal(true)}
              aria-label="Open thread with backup code"
              title="Open with backup code"
              className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-muted"
            >
              <KeyRound className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={startNewChat}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"
            >
              <MessageSquarePlus className="size-4" aria-hidden="true" />
              <span>New</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-[#FFBA38]/25 text-[#2C1A12]">
                <Lock className="size-6" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-bold text-foreground">No chats yet</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Tap New to start an anonymous message, or tap the key icon to restore a chat with a backup code.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-1">
              {items.map((item) => {
                const latestMsg = item.thread.messages[item.thread.messages.length - 1]
                const meta = statusMeta[item.thread.status]
                const isSelected = mode === 'thread' && activeItem?.token === item.token

                return (
                  <li key={item.token}>
                    <button
                      type="button"
                      onClick={() => openThread(item.token)}
                      className={cn(
                        'flex min-h-[68px] w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors',
                        isSelected ? 'bg-[#F3DFCE]/75' : 'hover:bg-muted/60 active:bg-muted',
                      )}
                    >
                      <div className="relative flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-[#FAF5EE] p-1">
                        <Image
                          src="/ituSkits Logo.png"
                          alt=""
                          width={979}
                          height={733}
                          className="h-6 w-auto object-contain"
                        />
                        <span
                          className={cn(
                            'absolute right-0 bottom-0 size-3 rounded-full border-2 border-card',
                            meta.dotClassName,
                          )}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-display text-sm font-extrabold text-foreground">
                            {item.thread.topic ? topicMap[item.thread.topic] ?? 'Itu - Wisdom' : 'Itu - Wisdom'}
                          </span>
                          <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                            {formatTime(item.thread.last_activity_at)}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <p className="truncate text-sm text-muted-foreground">
                            {latestMsg?.sender === 'admin' ? 'Itu: ' : 'You: '}
                            {latestMsg?.body ?? ''}
                          </p>
                          <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold', meta.badgeClassName)}>
                            {meta.label}
                          </span>
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-border p-3">
          <button
            type="button"
            onClick={() => setShowInfoSheet(true)}
            className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-semibold text-foreground/85 transition-colors hover:bg-muted"
          >
            <span className="flex items-center gap-2">
              <Info className="size-4 text-primary" aria-hidden="true" />
              About, safety &amp; privacy
            </span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* RIGHT PANE: Active Conversation App Window */}
      <div
        className={cn(
          'relative flex h-full min-h-0 flex-col bg-[#EFE7DC]',
          mobileScreen === 'chat' ? 'flex w-full' : 'hidden md:flex',
        )}
      >
        {/* App Bar Header (No Online dot) */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileScreen('list')}
              aria-label="Back to messages list"
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted md:hidden"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>

            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-[#FAF5EE] p-1">
              <Image
                src="/ituSkits Logo.png"
                alt="Itu - Wisdom"
                width={979}
                height={733}
                className="h-6 w-auto object-contain"
              />
            </div>

            <div className="min-w-0">
              <p className="truncate font-display text-base font-extrabold leading-tight text-foreground sm:text-lg">
                Itu - Wisdom
              </p>
              <p className="truncate text-xs text-muted-foreground">
                Certified pastor &amp; counselor
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {mode === 'thread' && activeItem ? (
              <button
                type="button"
                onClick={() => copyCode(activeItem.token)}
                title="Copy private backup code"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-bold text-foreground transition-colors hover:bg-muted"
              >
                {copiedToken === activeItem.token ? (
                  <>
                    <Check className="size-3.5 text-success" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{activeItem.token}</span>
                    <span className="sm:hidden">Code</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowCodeModal(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-bold text-foreground transition-colors hover:bg-muted md:hidden"
              >
                <KeyRound className="size-3.5" aria-hidden="true" />
                <span>Code</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowInfoSheet(true)}
              aria-label="About, safety and privacy details"
              className="flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
            >
              <Info className="size-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Scrollable Chat Wallpaper & Message Feed */}
        <div
          ref={scrollContainerRef}
          style={{
            backgroundImage: 'radial-gradient(rgba(44, 26, 18, 0.06) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
          className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-4 sm:px-6 sm:py-5"
        >
          {/* Encryption / Privacy Notice Chip */}
          <div className="mx-auto flex max-w-md items-center gap-1.5 rounded-xl bg-[#FAF5EE]/95 px-3.5 py-1.5 text-center text-[11px] font-semibold text-[#2C1A12]/80 shadow-2xs">
            <Lock className="size-3 shrink-0 text-success" aria-hidden="true" />
            <span>Anonymous &amp; private. Deleted automatically 30 days after last reply.</span>
          </div>

          {mode === 'new' ? (
            <>
              <div className="mx-auto my-1 rounded-full bg-card/90 px-3 py-0.5 text-[11px] font-bold text-muted-foreground shadow-2xs">
                Today
              </div>

              {/* Welcome Bubble */}
              <div className="flex max-w-[88%] flex-col gap-1.5 self-start rounded-[18px_18px_18px_4px] bg-white px-4 py-3 text-[#2C1A12] shadow-[0_1px_2px_rgba(44,26,18,0.08)] sm:max-w-[75%]">
                <span className="text-xs font-extrabold text-primary">Itu - Wisdom</span>
                <p className="text-[15px] leading-relaxed sm:text-base">
                  Carrying something heavy? Say it here. Nobody will know it&apos;s you.
                </p>
                <p className="text-[15px] leading-relaxed text-[#2C1A12]/85 sm:text-base">
                  Write it the way you would say it to a friend. I read every message, reply right here when time
                  allows, and answer common questions in my weekly videos.
                </p>
                <p className="text-sm leading-relaxed text-[#2C1A12]/80">
                  Want chat history saved to an account?{' '}
                  <Link href="/account" className="font-bold underline underline-offset-2">
                    Create an account
                  </Link>
                  . Account chats are linked to your identity; this anonymous chat stays separate.
                </p>
              </div>

              {/* Single-row scrollable topic chips */}
              <div className="flex flex-col gap-1.5 pt-1">
                <p className="px-1 text-[11px] font-bold tracking-wider text-foreground/65 uppercase">
                  Topic (optional)
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {askTopicOptions.map((option) => {
                    const active = selectedTopic === option.value
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedTopic(active ? '' : option.value)}
                        className={cn(
                          'shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold shadow-2xs transition-colors',
                          active
                            ? 'border-foreground bg-foreground text-background'
                            : 'border-border bg-white/95 text-foreground hover:border-primary',
                        )}
                      >
                        {option.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </>
          ) : activeItem ? (
            <>
              {renderedMessages.map((msg, index) => {
                const isAdmin = msg.sender === 'admin'
                const prevMsg = renderedMessages[index - 1]
                const dateLabel = formatDateLabel(msg.created_at)
                const prevDateLabel = prevMsg ? formatDateLabel(prevMsg.created_at) : null
                const showDatePill = dateLabel !== '' && dateLabel !== prevDateLabel
                const showSenderName = isAdmin && prevMsg?.sender !== 'admin'

                return (
                  <div key={msg.id} className="flex flex-col gap-2">
                    {showDatePill ? (
                      <div className="mx-auto my-1 rounded-full bg-card/90 px-3 py-0.5 text-[11px] font-bold text-muted-foreground shadow-2xs">
                        {dateLabel}
                      </div>
                    ) : null}

                    <div
                      className={cn(
                        'flex max-w-[86%] flex-col px-4 py-2.5 shadow-[0_1px_2px_rgba(44,26,18,0.08)] sm:max-w-[74%]',
                        isAdmin
                          ? 'self-start rounded-[18px_18px_18px_4px] bg-white text-[#2C1A12]'
                          : 'self-end rounded-[18px_18px_4px_18px] bg-[#2C1A12] text-[#FAF5EE]',
                        msg.pending && 'opacity-75',
                      )}
                    >
                      {showSenderName ? (
                        <span className="mb-0.5 text-xs font-extrabold text-primary">Itu - Wisdom</span>
                      ) : null}
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed sm:text-base">{msg.body}</p>
                      <div
                        className={cn(
                          'mt-1 flex items-center justify-end gap-1 text-[10px] font-medium',
                          isAdmin ? 'text-muted-foreground' : 'text-[#FAF5EE]/70',
                        )}
                      >
                        <span>{formatTime(msg.created_at)}</span>
                        {!isAdmin ? (
                          msg.pending ? (
                            <Clock className="size-3" aria-hidden="true" />
                          ) : activeItem.thread.status === 'replied' ? (
                            <CheckCheck className="size-3.5 text-[#FFBA38]" aria-hidden="true" />
                          ) : (
                            <Check className="size-3.5" aria-hidden="true" />
                          )
                        ) : null}
                      </div>
                    </div>
                  </div>
                )
              })}

              {justSentToken === activeItem.token ? (
                <div
                  role="status"
                  className="mx-auto mt-1 flex max-w-md flex-col gap-1 rounded-2xl border border-[#3DA872]/40 bg-[#CFEFE0] px-4 py-3 text-center text-xs font-medium text-[#173A2B] shadow-2xs"
                >
                  <p className="font-bold">
                    Message sent. Thank you for trusting me with it.
                  </p>
                  <p>
                    Return to this app anytime to see my reply, or keep backup code{' '}
                    <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-[#2C1A12]">
                      {activeItem.token}
                    </code>
                    .
                  </p>
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        {/* Optional Attachment Popover (+ button) */}
        {mode === 'new' && showAttachSheet ? (
          <div className="border-t border-border bg-[#FAF5EE] px-4 py-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <label htmlFor="chat-reply-contact" className="block text-xs font-bold text-foreground">
                  Want a personal reply? (Email or WhatsApp, optional)
                </label>
                <input
                  id="chat-reply-contact"
                  type="text"
                  value={replyContact}
                  onChange={(event) => setReplyContact(event.target.value)}
                  placeholder="Email or WhatsApp number"
                  autoComplete="off"
                  className="mt-1.5 block w-full rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Leave blank to stay completely unidentifiable. If filled in, used only to reply to you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAttachSheet(false)}
                aria-label="Close reply contact panel"
                className="flex size-8 items-center justify-center rounded-full hover:bg-muted"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        {/* Bottom Play-Store Style Pill Composer */}
        <div className="shrink-0 border-t border-border bg-card px-3 py-2.5 sm:px-4 sm:py-3">
          {canReply ? (
            <form onSubmit={handleSendSubmit} noValidate className="flex flex-col gap-2">
              {mode === 'new' ? (
                <>
                  <input type="hidden" name="topic" value={selectedTopic} />
                  <input type="hidden" name="replyContact" value={replyContact} />
                  <input type="hidden" name="agreed" value={agreed ? 'on' : ''} />
                </>
              ) : null}
              <HoneypotField />

              {composerError ? (
                <p role="alert" className="px-2 text-xs font-semibold text-destructive">
                  {composerError}
                </p>
              ) : null}

              {/* Sleek 1-line consent strip on first message only */}
              {mode === 'new' ? (
                <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-background/80 px-3 py-1.5 text-xs text-foreground/85">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(event) => {
                      setAgreed(event.target.checked)
                      if (event.target.checked && composerError === 'Please tick the box to continue.') {
                        setComposerError(null)
                      }
                    }}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span>I understand this is asynchronous pastoral counsel, not an emergency service.</span>
                </label>
              ) : null}

              <div className="flex items-end gap-2">
                <div className="flex min-h-[46px] flex-1 items-end gap-1.5 rounded-[24px] border border-input bg-background px-2 py-1.5 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
                  {mode === 'new' ? (
                    <button
                      type="button"
                      onClick={() => setShowAttachSheet((prev) => !prev)}
                      aria-label="Add optional email or WhatsApp for personal reply"
                      title="Optional email or WhatsApp"
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-full transition-colors',
                        replyContact.trim() || showAttachSheet
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                  ) : null}

                  <label htmlFor="chat-composer-input" className="sr-only">
                    {mode === 'new' ? 'What is on your mind?' : 'Write a follow-up message'}
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="chat-composer-input"
                    name={mode === 'new' ? 'message' : 'body'}
                    rows={1}
                    maxLength={ASK_MAX_LENGTH}
                    value={draftText}
                    onChange={(event) => {
                      setDraftText(event.target.value)
                      autoResizeTextarea(event.target)
                    }}
                    onKeyDown={handleComposerKeyDown}
                    placeholder={
                      mode === 'new'
                        ? 'Write it like texting a friend...'
                        : `Follow-up (${THREAD_MAX_USER_MESSAGES - activeUserCount} left)...`
                    }
                    className="max-h-[132px] min-h-[32px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-snug text-foreground placeholder:text-muted-foreground outline-none sm:text-base"
                  />

                  {draftText.length > 1500 ? (
                    <span
                      className={cn(
                        'shrink-0 self-center pr-1.5 text-[11px] font-bold',
                        remainingChars < 0 ? 'text-destructive' : 'text-muted-foreground',
                      )}
                    >
                      {remainingChars}
                    </span>
                  ) : null}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-label={mode === 'new' ? 'Send anonymously' : 'Send follow-up'}
                  className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform hover:scale-105 hover:bg-primary-hover active:scale-95 disabled:opacity-50"
                >
                  <SendHorizontal className="size-5 translate-x-0.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-3 py-1">
              <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                {activeItem?.thread.status === 'closed'
                  ? 'This conversation is closed.'
                  : 'Follow-up limit reached for this chat.'}
              </p>
              <button
                type="button"
                onClick={startNewChat}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                New chat
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Backup Code Recovery Modal */}
      {showCodeModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="backup-code-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowCodeModal(false)
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/50 p-4"
        >
          <div className="flex w-full max-w-md flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h3 id="backup-code-modal-title" className="font-display text-xl font-extrabold text-foreground">
                Open with backup code
              </h3>
              <button
                type="button"
                onClick={() => setShowCodeModal(false)}
                aria-label="Close dialog"
                className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Paste the 16-character backup code you received when you sent your message to restore that conversation on
              this device.
            </p>
            <form onSubmit={handleLookupSubmit} className="flex flex-col gap-3">
              <input
                type="text"
                value={codeInput}
                onChange={(event) => setCodeInput(event.target.value)}
                placeholder="e.g. 7f3a-9c12-4b8e-d105"
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5 font-mono text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring"
              />
              {lookupError ? <p className="text-xs font-medium text-destructive">{lookupError}</p> : null}
              <button
                type="submit"
                disabled={isLoadingThreads}
                className="h-11 rounded-full bg-foreground font-bold text-background transition-colors hover:bg-foreground/90"
              >
                {isLoadingThreads ? 'Checking...' : 'Open chat'}
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* About, Safety & Privacy Sheet */}
      {showInfoSheet ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="chat-info-sheet-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowInfoSheet(false)
          }}
          className="fixed inset-0 z-[70] flex justify-end bg-foreground/50"
        >
          <div className="flex h-full w-full max-w-md flex-col gap-5 overflow-y-auto bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 id="chat-info-sheet-title" className="font-display text-2xl font-extrabold text-foreground">
                About this inbox
              </h3>
              <button
                type="button"
                onClick={() => setShowInfoSheet(false)}
                aria-label="Close info panel"
                className="flex size-10 items-center justify-center rounded-full hover:bg-muted"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-4 text-sm leading-relaxed text-foreground/85">
              <div className="rounded-2xl bg-[#FFBA38]/25 p-4 text-[#2C1A12]">
                <p className="font-display text-base font-extrabold">What this is</p>
                <p className="mt-1">
                  A safe place to ask, vent, or share what is on your mind. You get encouragement and honest counsel
                  from a certified pastor and counselor.
                </p>
              </div>

              <div className="rounded-2xl bg-[#22384E] p-4 text-[#FAF5EE]">
                <p className="font-display text-base font-extrabold">How replies work</p>
                <p className="mt-1 text-[#FAF5EE]/85">
                  I read your message, reply right here in this chat when time allows, and answer common questions in my
                  weekly videos (rewritten so nobody can recognize themselves).
                </p>
              </div>

              <div className="rounded-2xl bg-[#F3DFCE] p-4 text-[#2C1A12]">
                <p className="font-display text-base font-extrabold">Not an emergency hotline</p>
                <p className="mt-1">
                  Replies are asynchronous. If you are in immediate physical danger, please contact local emergency
                  services or a trusted person right away.
                </p>
              </div>

              <div className="flex flex-col gap-2 rounded-2xl border border-border bg-background p-4">
                <p className="font-display text-base font-extrabold text-foreground">Privacy notice</p>
                <p>
                  <strong>Collected:</strong> Your message, optional topic, and optional email or WhatsApp if provided.
                </p>
                <p>
                  <strong>Not collected:</strong> Your name, location, or account details. A random thread key is saved
                  locally on your device so you can check replies.
                </p>
                <p>
                  <strong>Who sees it:</strong> Only me.
                </p>
                <p>
                  <strong>Retention:</strong> Deleted 30 days after the last reply.
                </p>
                <p>
                  <strong>Deletion requests:</strong> {siteConfig.contactEmail}
                </p>
              </div>
            </div>

            <div className="mt-auto flex flex-col gap-2 pt-2 text-center">
              <div className="flex items-center justify-center gap-4 text-xs font-semibold text-muted-foreground">
                <Link href="/privacy" className="underline-offset-4 hover:text-foreground hover:underline">
                  Privacy policy
                </Link>
                <span aria-hidden="true">•</span>
                <Link href="/terms" className="underline-offset-4 hover:text-foreground hover:underline">
                  Terms
                </Link>
              </div>
              <p className="font-display text-sm font-bold text-muted-foreground">
                Made with care by Itu - Wisdom. You are not alone.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
