import type { Metadata } from 'next'
import { AskInbox } from '@/components/ask-inbox'
import { CreativeBlob } from '@/components/creative-blob'
import { SafetySupportCard } from '@/components/safety-support-card'
import { SectionHeading } from '@/components/section-heading'
import { siteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Send a Message Anonymously',
  description:
    'Send a private, anonymous message. I read every one and answer common questions in my videos every week.',
  alternates: { canonical: '/ask' },
}

const infoCards = [
  {
    tag: 'What this is',
    title: 'A safe place to speak freely',
    body: 'This is a safe place to ask, vent, or share what is on your mind. It could be worry, failure, a hard season, or a question about your faith. You get encouragement and honest guidance from someone who has been where you are.',
    cardClassName: 'bg-[#FFBA38] text-[#2C1A12] rounded-[34px_14px_30px_18px] hover:-rotate-[0.5deg]',
    tagClassName: 'bg-[#2C1A12] text-[#FAF5EE]',
    bodyClassName: 'text-[#2C1A12]/90',
    blobVariant: 0 as const,
    blobClassName: '-bottom-10 -right-8 size-40 text-[#FAF5EE]/45',
    blobAccentClassName: 'fill-[#E86A58]',
  },
  {
    tag: 'How replies work',
    title: 'Answered with care',
    body: 'I read your message, and when many people ask the same thing, I answer it in a video. I rewrite every question so nobody can recognize themselves. If you asked for a personal reply, I will contact you at the email or number you left, as time allows.',
    cardClassName: 'bg-[#22384E] text-[#FAF5EE] rounded-[16px_36px_18px_32px] hover:rotate-[0.5deg]',
    tagClassName: 'bg-[#FFBA38] text-[#2C1A12]',
    bodyClassName: 'text-[#FAF5EE]/85',
    blobVariant: 2 as const,
    blobClassName: '-top-10 -right-8 size-44 text-[#E86A58]/30',
    blobAccentClassName: 'fill-[#3DA872]',
  },
  {
    tag: 'What this is not',
    title: 'Not professional or emergency care',
    body: 'I am not a licensed counselor, doctor, or emergency service. This page does not replace professional help. If you are in danger or thinking of ending your life, please do not wait for a reply here. Contact local emergency services or a trusted person right now.',
    cardClassName: 'bg-[#F3DFCE] text-[#2C1A12] rounded-[28px_14px_34px_16px] hover:-rotate-[0.4deg]',
    tagClassName: 'bg-[#E86A58] text-[#FAF5EE]',
    bodyClassName: 'text-[#2C1A12]/90',
    blobVariant: 4 as const,
    blobClassName: '-bottom-10 -right-8 size-40 text-[#E86A58]/25',
    blobAccentClassName: 'fill-[#FFBA38]',
  },
]

const privacyPoints = [
  {
    label: 'What I collect',
    text: 'Your message, the topic you picked, and your email or number only if you choose to add one.',
  },
  {
    label: 'What I do not collect',
    text: 'Your name, your location, or any personal account details. To let you check replies inside the app, a random thread key is stored on your device (and rate limiting uses a temporary one-way hash rather than saving IP addresses).',
  },
  {
    label: 'Why',
    text: 'To read your message, reply in the app when time allows, and answer common questions in my content.',
  },
  {
    label: 'Who sees it',
    text: 'Only me.',
  },
  {
    label: 'How long I keep it',
    text: '30 days after the last reply, then the thread is deleted.',
  },
  {
    label: 'Your rights',
    text: `If you left contact details, you can ask me to delete your message at ${siteConfig.contactEmail}.`,
  },
]

export default function AskPage() {
  return (
    <main id="main" className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-12 sm:px-6 sm:py-16">
      <section className="flex flex-col gap-5">
        <SectionHeading
          as="h1"
          eyebrow="Anonymous inbox"
          title="Carrying something heavy? Say it here. Nobody will know it's you."
          description="Send a private message. I read every one and answer the common questions in my videos every week."
          className="max-w-3xl"
        />
        <p className="w-fit rounded-full border border-[#E86A58]/40 bg-[#F3DFCE] px-4 py-2 text-sm font-semibold text-[#2C1A12]">
          Need urgent support?{' '}
          <a href="#safety-support" className="underline underline-offset-4 hover:text-primary-hover">
            View emergency and crisis helplines below
          </a>
          .
        </p>
      </section>

      <section aria-label="Send an anonymous message" className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[34px_16px_38px_16px] border border-border bg-card p-6 shadow-sm sm:p-8">
          <AskInbox />
        </div>

        <div className="flex flex-col gap-6">
          {infoCards.map((card, index) => (
            <article
              key={card.tag}
              className={cn(
                'group relative flex flex-col gap-4 overflow-hidden p-6 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg sm:p-7',
                card.cardClassName,
              )}
            >
              <CreativeBlob
                variant={card.blobVariant}
                className={cn('absolute', card.blobClassName)}
                accentClassName={card.blobAccentClassName}
                delayMs={index * 650}
              />
              <span
                className={cn(
                  'relative inline-flex w-fit rounded-full px-3.5 py-1 text-xs font-bold tracking-[0.14em] uppercase',
                  card.tagClassName,
                )}
              >
                {card.tag}
              </span>
              <h2 className="relative font-display text-2xl font-extrabold">{card.title}</h2>
              <p className={cn('relative text-lg leading-relaxed text-pretty', card.bodyClassName)}>{card.body}</p>
            </article>
          ))}
        </div>
      </section>

      <SafetySupportCard id="safety-support" />

      <section
        aria-labelledby="ask-privacy-heading"
        className="flex flex-col gap-6 rounded-[30px_14px_34px_16px] border border-border bg-card p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-[0.14em] text-primary uppercase">Privacy notice</p>
          <h2 id="ask-privacy-heading" className="font-display text-2xl font-extrabold sm:text-3xl">
            How your message is handled
          </h2>
        </div>

        <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {privacyPoints.map((point) => (
            <div key={point.label} className="flex flex-col gap-1.5 rounded-xl border border-border bg-background p-4">
              <dt className="text-sm font-bold tracking-wider uppercase text-foreground">{point.label}</dt>
              <dd className="text-base leading-relaxed text-foreground/85">{point.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="text-center font-display text-lg font-bold text-foreground/80">
        Made with care by Itu - Wisdom. You are not alone.
      </p>
    </main>
  )
}
