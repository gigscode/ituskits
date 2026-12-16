'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { loginStudioAction } from '@/app/actions/studio'
import { TextField } from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function StudioLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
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
          Configure Supabase Auth and the server-side service role key, then assign your account the super_admin role
          in user_roles to unlock the studio.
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
        <div>
          <label htmlFor="studio-password" className="block text-sm font-medium text-foreground">
            Password
          </label>
          <div className="relative">
            <input
              id="studio-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              disabled={!configured || isPending}
              className="mt-2 block w-full rounded-md border border-input bg-card px-3.5 py-2.5 pr-12 text-base text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:opacity-50"
            />
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              disabled={!configured || isPending}
              className="absolute inset-y-2 right-1 flex w-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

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
