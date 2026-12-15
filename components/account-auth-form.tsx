'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import { registerAccountAction, signInAccountAction } from '@/app/account/actions'

export function AccountAuthForm() {
  const router = useRouter()
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-up')
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const result =
        mode === 'sign-up' ? await registerAccountAction(formData) : await signInAccountAction(formData)
      setFeedback(result)
      if (result.ok) router.refresh()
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
          <input
            name="password"
            type="password"
            autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
            minLength={8}
            maxLength={128}
            required
            className="h-11 rounded-xl border border-input bg-background px-3 text-base font-normal outline-none focus-visible:border-ring"
          />
          {mode === 'sign-up' ? (
            <span className="text-xs font-normal text-muted-foreground">Use at least 8 characters.</span>
          ) : null}
        </label>

        {feedback ? (
          <p role={feedback.ok ? 'status' : 'alert'} className="text-sm font-medium text-foreground">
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
          }}
          className="font-bold text-foreground underline underline-offset-4"
        >
          {mode === 'sign-up' ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </div>
  )
}
