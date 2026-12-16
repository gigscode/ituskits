import type { Metadata } from 'next'
import Link from 'next/link'
import { StudioDashboard } from '@/components/studio-dashboard'
import { StudioLoginForm } from '@/components/studio-login-form'
import { buttonVariants } from '@/components/ui/button'
import { listStudioThreads, studioThreadsLoadErrorMessage } from '@/lib/ask-threads'
import { getStudioSalesSummary } from '@/lib/flash-sale-db'
import { getPaystackFallbackPaymentUrl } from '@/lib/paystack'
import { getStudioAdmin, isStudioConfigured } from '@/lib/studio-auth'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Studio',
  robots: { index: false, follow: false },
}

export default async function StudioPage() {
  const admin = await getStudioAdmin()

  if (!admin) {
    return (
      <main id="main" className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center gap-6 px-4 py-16 sm:px-6">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold tracking-[0.18em] text-primary uppercase">Private studio</p>
          <h1 className="font-display text-4xl font-extrabold text-balance">ITU SKITS Studio Sign-In</h1>
          <p className="text-lg text-pretty text-foreground/85">
            Sign in with a Supabase account granted the super_admin role. Public account registration does not grant studio access.
          </p>
        </div>

        <StudioLoginForm configured={isStudioConfigured()} />

        <div>
          <Link href="/" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-6 text-base')}>
            Back to the website
          </Link>
        </div>
      </main>
    )
  }

  const [threadsRes, salesRes] = await Promise.all([listStudioThreads(), getStudioSalesSummary()])

  return (
    <main id="main" className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <StudioDashboard
        adminEmail={admin.email}
        initialThreads={threadsRes.ok ? threadsRes.threads : []}
        threadsError={!threadsRes.ok ? studioThreadsLoadErrorMessage(threadsRes) : null}
        salesSummary={salesRes.ok ? salesRes.summary : null}
        salesError={!salesRes.ok ? salesRes.message : null}
        fallbackPaymentUrl={getPaystackFallbackPaymentUrl()}
      />
    </main>
  )
}
