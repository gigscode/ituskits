import type { Metadata } from 'next'
import { AccountAuthForm } from '@/components/account-auth-form'
import { AccountInbox } from '@/components/account-inbox'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { listAccountThreads } from '@/lib/account-threads'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your Account',
  robots: { index: false, follow: false },
}

type AccountPageProps = {
  searchParams: Promise<{ notice?: string | string[]; auth?: string | string[] }>
}

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams
  const noticeKey = typeof params.notice === 'string' ? params.notice : ''
  const authKey = typeof params.auth === 'string' ? params.auth : ''
  const notice =
    noticeKey === 'account-created'
      ? { tone: 'success' as const, message: 'Account created. You can start a conversation below.' }
      : noticeKey === 'confirm-email'
        ? { tone: 'success' as const, message: 'Account created. Check your email to confirm your address, then sign in.' }
        : noticeKey === 'signed-in'
          ? { tone: 'success' as const, message: 'Signed in successfully.' }
          : authKey === 'verification-failed'
            ? { tone: 'error' as const, message: 'That confirmation link is invalid or expired. Try signing in or creating the account again.' }
            : null

  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return (
      <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-12">
        <p role="alert" className="w-full rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm">
          Account sign-in is not configured. Set the Supabase URL and anon key in the server environment.
        </p>
      </main>
    )
  }

  const { data } = await supabase.auth.getUser()
  if (!data.user) {
    return (
      <main id="main" className="mx-auto flex w-full flex-1 items-center px-4 py-12 sm:px-6">
        <AccountAuthForm initialNotice={notice} />
      </main>
    )
  }

  const result = await listAccountThreads(data.user.id)
  if (!result.ok) {
    const message =
      result.reason === 'schema_not_ready'
        ? 'Account chat setup is incomplete. Ask the site owner to apply the account-chat database migration in Supabase, then reload.'
        : result.reason === 'not_configured'
          ? 'Account chat is not configured on the server. Check the Supabase server environment.'
          : 'Could not load your conversations. Please check the Supabase configuration and try again.'

    return (
      <main id="main" className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-12">
        <p role="alert" className="w-full rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm">
          {message}
        </p>
      </main>
    )
  }

  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
      <AccountInbox email={data.user.email ?? ''} initialThreads={result.threads} initialNotice={notice} />
    </main>
  )
}
