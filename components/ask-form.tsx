'use client'

import { Check, Copy } from 'lucide-react'
import { useState, useTransition, type FormEvent } from 'react'
import { submitAnonymousMessage, type AskSubmitResult } from '@/app/actions/ask'
import {
  CheckboxField,
  FormStatus,
  HoneypotField,
  SelectField,
  TextField,
} from '@/components/form-fields'
import { SafetySupportCard } from '@/components/safety-support-card'
import { buttonVariants } from '@/components/ui/button'
import { ASK_MAX_LENGTH, askTopicOptions } from '@/lib/ask-options'
import type { ThreadWithMessages } from '@/lib/ask-threads'
import { cn } from '@/lib/utils'

type AskFormProps = {
  onThreadCreated?: (token: string, thread: ThreadWithMessages) => void
  onViewReplies?: () => void
}

export function AskForm({ onThreadCreated, onViewReplies }: AskFormProps) {
  const [messageText, setMessageText] = useState('')
  const [result, setResult] = useState<AskSubmitResult>({ status: 'idle' })
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()

  const remaining = ASK_MAX_LENGTH - messageText.length
  const fieldErrors = result.status === 'error' ? result.fieldErrors : undefined
  const messageErrors = fieldErrors?.message

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const next = await submitAnonymousMessage(formData)
      setResult(next)
      if (next.status === 'success') {
        form.reset()
        setMessageText('')
        setCopied(false)
        onThreadCreated?.(next.threadToken, next.thread)
      }
    })
  }

  async function copyCode(token: string) {
    try {
      await navigator.clipboard.writeText(token)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} aria-busy={isPending} noValidate className="flex flex-col gap-5">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="ask-message" className="block text-base font-semibold text-foreground">
              What is on your mind?
            </label>
            <span
              aria-live="polite"
              className={cn(
                'text-sm font-medium',
                remaining < 0 ? 'text-destructive' : 'text-muted-foreground',
              )}
            >
              {remaining.toLocaleString()} characters left
            </span>
          </div>
          <textarea
            id="ask-message"
            name="message"
            rows={6}
            value={messageText}
            onChange={(event) => setMessageText(event.target.value)}
            placeholder="Write it the way you would say it to a friend. No names needed."
            aria-invalid={messageErrors?.length ? true : undefined}
            aria-describedby={messageErrors?.length ? 'ask-message-error' : undefined}
            className="mt-2 block w-full resize-y rounded-md border border-input bg-card px-3.5 py-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:opacity-50"
          />
          {messageErrors?.length ? (
            <p id="ask-message-error" className="mt-1.5 text-sm font-medium text-destructive">
              {messageErrors[0]}
            </p>
          ) : null}
        </div>

        <SelectField
          id="ask-topic"
          name="topic"
          label="What is this about? (optional)"
          placeholder="Choose a topic (optional)"
          options={[...askTopicOptions]}
          errors={fieldErrors?.topic}
        />

        <TextField
          id="ask-reply-contact"
          name="replyContact"
          type="text"
          label="Want a personal reply? (optional)"
          placeholder="Email or WhatsApp number"
          hint="Leave an email or WhatsApp number only if you want one. If you leave this blank, I cannot identify you. If you fill it in, I will use it only to reply to you."
          autoComplete="off"
          errors={fieldErrors?.replyContact}
        />

        <CheckboxField
          id="ask-agreed"
          name="agreed"
          label="I understand this is encouragement and guidance, not professional counseling or emergency help."
          errors={fieldErrors?.agreed}
        />

        <HoneypotField />

        <div className="pt-1">
          <button
            type="submit"
            disabled={isPending}
            className={cn(buttonVariants({ size: 'lg' }), 'h-12 w-full px-7 text-base font-bold sm:w-auto')}
          >
            {isPending ? 'Sending...' : 'Send anonymously'}
          </button>
        </div>

        {result.status === 'error' ? <FormStatus result={result} /> : null}
      </form>

      {result.status === 'success' ? (
        <div role="status" className="flex flex-col gap-5 rounded-[24px_12px_28px_14px] border-2 border-success bg-card p-6 shadow-xs">
          <div className="flex flex-col gap-3">
            <p className="font-display text-2xl font-bold text-foreground">
              Your message has been sent. Thank you for trusting me with it.
            </p>
            <p className="text-lg leading-relaxed text-pretty text-foreground/85">
              You are not alone, and you are not behind. I will answer the common questions in my videos, and I will
              never use your name or any detail that could identify you.
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4">
            <p className="text-sm font-bold tracking-wider uppercase text-foreground">
              Your private reply code (saved to this device)
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Return to this page anytime in the app to check for my reply. Save this backup code in case you switch
              browsers or clear device data:
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <code className="rounded-md border border-border bg-card px-3 py-1.5 font-mono text-base font-bold text-foreground">
                {result.threadToken}
              </code>
              <button
                type="button"
                onClick={() => copyCode(result.threadToken)}
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1.5')}
              >
                {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                {copied ? 'Copied' : 'Copy code'}
              </button>
              {onViewReplies ? (
                <button
                  type="button"
                  onClick={onViewReplies}
                  className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'font-semibold')}
                >
                  Open my replies tab
                </button>
              ) : null}
            </div>
          </div>

          <SafetySupportCard className="border border-[#E86A58]/30 bg-background" />
        </div>
      ) : null}
    </div>
  )
}
