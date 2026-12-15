'use client'

import Link from 'next/link'
import { useState, useTransition, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { registerAccountAction, signInAccountAction } from '@/app/account/actions'

export function AccountAuthForm({
  initialNotice,
}: {
  initialNotice?: { message: string; tone: 'success' | 'error' } | null
}) {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-up')
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(initialNotice ?? null)
  const [showPassword, setShowPassword] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result =
        mode === 'sign-up' ? await registerAccountAction(formData) : await signInAccountAction(formData)
      setFeedback({ tone: 'error', message: result.message })
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Your account</p>
        <h1 className="font-display text-3xl font-extrabold">
          {mode === 'sign-up' ? 'Create an account' : 'Sign in'}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Account conversations are saved to your account, so you can return to them on another device. They are not
          anonymous: the studio admin can see they are linked to your account. For anonymous messages, use{' '}
          <Link href="/ask" className="font-semibold underline underline-offset-4">
            anonymous chat
          </Link>
          .
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="h-11 rounded-xl border border-input bg-background px-3 text-base font-normal outline-none focus-visible:border-ring"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Password
          <span className="relative">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
              minLength={8}
              maxLength={128}
              required
              className="h-11 w-full rounded-xl border border-input bg-background px-3 pr-12 text-base font-normal outline-none focus-visible:border-ring"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </span>
          {mode === 'sign-up' ? (
            <span className="text-xs font-normal text-muted-foreground">Use at least 8 characters.</span>
          ) : null}
        </label>

        {feedback ? (
          <p
            role={feedback.tone === 'success' ? 'status' : 'alert'}
            aria-live={feedback.tone === 'success' ? 'polite' : 'assertive'}
            className={`rounded-xl border p-3 text-sm font-medium ${
              feedback.tone === 'success'
                ? 'border-success/40 bg-success/10 text-foreground'
                : 'border-destructive/40 bg-destructive/10 text-destructive'
            }`}
          >
            {feedback.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="h-11 rounded-full bg-primary px-5 font-bold text-primary-foreground disabled:opacity-60"
        >
          {isPending ? 'Please wait...' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {mode === 'sign-up' ? 'Already have an account?' : 'New here?'}{' '}
        <button
          type="button"
          onClick={() => {
            setMode((current) => (current === 'sign-up' ? 'sign-in' : 'sign-up'))
            setFeedback(null)
            setShowPassword(false)
          }}
          className="font-bold text-foreground underline underline-offset-4"
        >
          {mode === 'sign-up' ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </div>
  )
}
