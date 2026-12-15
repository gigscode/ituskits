import type { Metadata } from 'next'
import { SectionHeading } from '@/components/section-heading'

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How ITU SKITS handles account-linked and anonymous messages, subscriptions and enquiries.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-12 sm:px-6 sm:py-16">
      <SectionHeading as="h1" eyebrow="Legal" title="Privacy policy" description="Last updated 8 December 2026." />
      <div className="flex flex-col gap-8 text-lg leading-[1.7] text-pretty text-foreground/85 sm:text-xl">
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">What we collect</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Your email address and consent choice when you subscribe for updates.</li>
            <li>Your name, work email, company, website, enquiry type and project details when you send a partnership enquiry.</li>
            <li>Your name, email address and message when you contact us.</li>
            <li>
              If you create an account, your email address and account-linked conversations with the studio. These chats
              are not anonymous. Anonymous messages remain separate and use a private recovery code instead.
            </li>
          </ul>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">How we use it</h2>
          <p>
            We use these details to provide the service you chose, manage account conversations, and respond to your
            enquiries. Account conversations are visible to the studio admin; anonymous messages are kept separate. We
            do not sell your details.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Message retention</h2>
          <p>
            Anonymous and account-linked conversations are deleted 30 days after their last activity. To request
            deletion sooner, contact us through the contact page.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Analytics</h2>
          <p>
            Analytics are not active on this website yet. If we add them, this policy will describe what is measured
            and we will ask for consent where the law requires it.
          </p>
        </section>
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-2xl font-bold">Your choices</h2>
          <p>
            You can unsubscribe from updates at any time. To ask for your details to be corrected or deleted, contact us
            through the contact page.
          </p>
        </section>
      </div>
    </main>
  )
}
