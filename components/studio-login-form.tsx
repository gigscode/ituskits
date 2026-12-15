'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import { loginStudioAction } from '@/app/actions/studio'
import { TextField } from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function StudioLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      const res = await loginStudioAction(formData)
      if (!res.ok) {
        setError(res.message)
        return
      }
      setError(null)
      router.refresh()
    })
  }

  return (
    <div className="flex flex-col gap-6 rounded-[28px_14px_30px_16px] border border-border bg-card p-6 shadow-sm sm:p-8">
      {!configured ? (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm font-medium text-destructive">
          Add SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, and ADMIN_EMAIL to your environment
          variables and create your admin user in Supabase Auth to unlock the studio.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} aria-busy={isPending} className="flex flex-col gap-5">
        <TextField
          id="studio-email"
          name="email"
          type="email"
          autoComplete="email"
          label="Admin email"
          required
          disabled={!configured || isPending}
        />
        <TextField
          id="studio-password"
          name="password"
          type="password"
          autoComplete="current-password"
          label="Password"
          required
          disabled={!configured || isPending}
        />

        {error ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!configured || isPending}
          className={cn(buttonVariants({ size: 'lg' }), 'h-12 w-full px-6 text-base font-bold')}
        >
          {isPending ? 'Signing in...' : 'Sign in to studio'}
        </button>
      </form>
    </div>
  )
}
