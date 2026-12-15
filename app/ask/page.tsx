import type { Metadata } from 'next'
import { AskInbox } from '@/components/ask-inbox'

export const metadata: Metadata = {
  title: 'Send a Message Anonymously',
  description:
    'Send a private, anonymous message. I read every one and answer common questions in my videos every week.',
  alternates: { canonical: '/ask' },
}

export default function AskPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-1 flex-col sm:px-6 sm:py-4">
      <h1 className="sr-only">Send a Message Anonymously to Itu - Wisdom</h1>
      <AskInbox />
    </main>
  )
}
