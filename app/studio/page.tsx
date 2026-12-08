import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Studio',
  robots: { index: false, follow: false },
}

// The studio stays closed until Supabase Auth and server-side permission checks exist. No mock sign-in is offered.
export default function StudioPage() {
  return (
    <main id="main" className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-4 py-16 sm:px-6">
      <p className="text-sm font-semibold tracking-[0.18em] uppercase">Private studio</p>
      <h1 className="font-display text-4xl font-extrabold text-balance">Studio sign-in is not connected yet</h1>
      <p className="text-lg text-pretty text-foreground/85">
        The ITU SKITS studio is limited to approved administrators. Access will be handled by Supabase Auth, which
        has not been connected to this project yet, so the studio stays closed. There is no public registration.
      </p>
      <div>
        <Link href="/" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-6 text-base')}>
          Back to the website
        </Link>
      </div>
    </main>
  )
}
