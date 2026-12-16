'use client'

import { ArrowRight, Check, Clock, Lock, ShieldCheck, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react'
import { startFlashSaleCheckoutAction, trackFlashSaleEventAction } from '@/app/actions/flash-sale'
import { CreativeBlob } from '@/components/creative-blob'
import { CheckboxField, HoneypotField, TextField } from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'
import {
  FLASH_SALE_DEADLINE_MS,
  FLASH_SALE_OFFER,
  formatNaira,
  getOfferPricingAt,
  type ActiveOfferPricing,
} from '@/lib/flash-sale-config'
import type { UtmContext } from '@/lib/flash-sale-db'
import { cn } from '@/lib/utils'

const UTM_STORAGE_KEY = 'ituskits_ai_anim_utm'

type CountdownParts = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getCountdownParts(nowMs: number): CountdownParts | null {
  const diff = FLASH_SALE_DEADLINE_MS - nowMs
  if (diff <= 0) return null

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { days, hours, minutes, seconds }
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

const learnBullets = [
  'Create consistent characters, backgrounds, and scenes for 2D animation',
  'Build 3D animated characters and scenes with accessible AI tools',
  'Develop story ideas, scripts, storyboards, and attention-grabbing hooks',
  'Create and edit short-form videos with voiceover, subtitles, and sound',
  'Plan social media content for different platforms, posting schedules, and audience growth',
  'Build a portfolio and explore creator and freelance opportunities',
]

const journeySteps = [
  {
    step: 'Day 1',
    title: 'Your first animated scene',
    detail: 'Set up your workflow using mostly free AI tools and animate your first talking scene.',
    cardClassName: 'bg-[#FFBA38] text-[#2C1A12] rounded-[28px_12px_26px_14px]',
  },
  {
    step: 'Day 2',
    title: 'Your first full story posted',
    detail: 'Connect scenes with dialogue, subtitles, pacing, and sound so your story lands on social feeds.',
    cardClassName: 'bg-[#22384E] text-[#FAF5EE] rounded-[14px_30px_14px_26px]',
  },
  {
    step: 'Day 3 & Beyond',
    title: 'A portfolio + lifetime mentorship',
    detail: 'Package a small portfolio to show clients, launch a channel you own, and grow with lifelong mentorship.',
    cardClassName: 'bg-[#CFEFE0] text-[#173A2B] rounded-[24px_14px_30px_12px]',
  },
]

const faqItems = [
  {
    question: 'Do I need to pay for any tools?',
    answer:
      'Mostly free tools. We teach you how to start and build scenes using free plans on leading AI image, voice, and video tools so you are not forced into expensive monthly subscriptions. Where optional paid upgrades exist (typically $10 to $20 per month if you scale up later), we show you clearly whether you even need them.',
  },
  {
    question: 'How do I get access after paying?',
    answer:
      'Immediately after payment confirmation, you get the link right on your screen to join the private cohort WhatsApp group and access the ongoing 3-day training, with lifelong mentorship.',
  },
  {
    question: 'How long do I have access?',
    answer: 'You keep lifetime access to the training recordings and lifelong mentorship inside the community.',
  },
  {
    question: 'Is this live or recorded?',
    answer: 'Both live and recorded. You can attend live sessions and review the step-by-step recordings anytime.',
  },
  {
    question: 'Who do I contact if I have a problem?',
    answer: `Email ${FLASH_SALE_OFFER.supportEmail} or message WhatsApp support on ${FLASH_SALE_OFFER.supportWhatsapp}.`,
  },
]

type AiAnimationFunnelProps = {
  initialPricing: ActiveOfferPricing
  checkoutNotice?: 'cancelled' | 'failed' | null
}

export function AiAnimationFunnel({ initialPricing, checkoutNotice = null }: AiAnimationFunnelProps) {
  const [nowMs, setNowMs] = useState(initialPricing.serverNowMs)
  const [showCheckoutModal, setShowCheckoutModal] = useState(checkoutNotice !== null)
  const [noticeBanner, setNoticeBanner] = useState<string | null>(
    checkoutNotice === 'cancelled'
      ? 'Payment was cancelled. No money was taken, and you can try again below whenever you are ready.'
      : checkoutNotice === 'failed'
        ? 'Your payment did not go through. No money was taken, so please try again below.'
        : null,
  )

  const [utm, setUtm] = useState<UtmContext>({
    utmSource: null,
    utmMedium: null,
    utmCampaign: null,
    utmContent: null,
    referrer: null,
  })

  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({})
  const [isPending, startTransition] = useTransition()
  const trackedPageViewRef = useRef(false)
  const submitLockRef = useRef(false)

  // Live 1-second tick so countdown updates and automatically expires at Dec 31 2026 11:59 PM WAT.
  useEffect(() => {
    setNowMs(Date.now())
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  // Capture UTM source parameters & referrer on first load, and persist in sessionStorage.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const fromUrl: UtmContext = {
      utmSource: params.get('utm_source')?.trim() || null,
      utmMedium: params.get('utm_medium')?.trim() || null,
      utmCampaign: params.get('utm_campaign')?.trim() || null,
      utmContent: params.get('utm_content')?.trim() || null,
      referrer: document.referrer || null,
    }

    let resolved = fromUrl
    try {
      const savedRaw = window.sessionStorage.getItem(UTM_STORAGE_KEY)
      const saved = savedRaw ? (JSON.parse(savedRaw) as UtmContext) : null
      if (fromUrl.utmSource || fromUrl.utmMedium || fromUrl.utmCampaign) {
        window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl))
      } else if (saved) {
        resolved = saved
      }
    } catch {
      // Ignore storage failures in private browsing.
    }

    setUtm(resolved)

    if (!trackedPageViewRef.current) {
      trackedPageViewRef.current = true
      trackFlashSaleEventAction({ eventType: 'page_view', utm: resolved }).catch(() => undefined)
    }
  }, [])

  // Close checkout modal on Escape
  useEffect(() => {
    if (!showCheckoutModal) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isPending) {
        setShowCheckoutModal(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showCheckoutModal, isPending])

  const pricing = getOfferPricingAt(nowMs)
  const countdown = pricing.isFlashActive ? getCountdownParts(nowMs) : null
  const ctaLabel = `Claim my ${pricing.amountFormatted} spot`

  function openCheckout(sourceSlot: string) {
    setCheckoutError(null)
    setFieldErrors({})
    setShowCheckoutModal(true)
    trackFlashSaleEventAction({
      eventType: 'cta_click',
      utm: { ...utm, utmContent: utm.utmContent || sourceSlot },
    }).catch(() => undefined)
  }

  function handleCheckoutSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitLockRef.current || isPending) return

    submitLockRef.current = true
    const formData = new FormData(event.currentTarget)

    startTransition(async () => {
      try {
        const res = await startFlashSaleCheckoutAction(formData)
        if (!res.ok) {
          setCheckoutError(res.message)
          setFieldErrors(res.fieldErrors ?? {})
          submitLockRef.current = false
          return
        }

        window.location.assign(res.checkoutUrl)
      } catch {
        setCheckoutError('Something went wrong starting checkout. Please try again.')
        submitLockRef.current = false
      }
    })
  }

  return (
    <div className="flex flex-1 flex-col pb-20 sm:pb-0">
      {/* 1. Top Flash Banner */}
      <div
        className={cn(
          'sticky top-0 z-40 border-b px-3 py-2.5 text-center shadow-xs',
          pricing.isFlashActive
            ? 'border-foreground/20 bg-foreground text-background'
            : 'border-border bg-[#F3DFCE] text-[#2C1A12]',
        )}
      >
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-1.5 sm:flex-row sm:gap-4">
          {pricing.isFlashActive ? (
            <>
              <p className="text-xs font-bold leading-snug sm:text-sm">
                Flash sale: {formatNaira(10000)} through December 31, 2026 at 11:59 PM WAT. After that, the price is{' '}
                {formatNaira(20000)}.
              </p>
              {countdown ? (
                <div
                  aria-label="Flash sale countdown"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-0.5 font-mono text-xs font-extrabold text-accent-foreground"
                >
                  <Clock className="size-3.5" aria-hidden="true" />
                  <span>
                    {countdown.days}d : {pad2(countdown.hours)}h : {pad2(countdown.minutes)}m : {pad2(countdown.seconds)}s
                  </span>
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-sm font-bold">
              The flash sale has ended. The current enrollment price is {pricing.amountFormatted}.
            </p>
          )}
        </div>
      </div>

      {/* Minimal brand header (keeps funnel clean without leaking to unrelated pages) */}
      <div className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="ITU SKITS home" className="inline-flex items-center gap-2.5">
            <Image
              src="/ituSkits Logo.png"
              alt="ITU SKITS"
              width={979}
              height={733}
              priority
              className="h-9 w-auto object-contain"
            />
          </Link>
          <span className="rounded-full bg-[#F3DFCE] px-3 py-1 text-xs font-bold text-[#2C1A12]">
            {FLASH_SALE_OFFER.productName}
          </span>
        </div>
      </div>

      {noticeBanner ? (
        <div className="mx-auto mt-4 w-full max-w-3xl px-4">
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-2xl border border-primary/50 bg-[#F3DFCE] p-4 text-sm font-semibold text-[#2C1A12]"
          >
            <p>{noticeBanner}</p>
            <button
              type="button"
              onClick={() => setNoticeBanner(null)}
              aria-label="Dismiss notice"
              className="shrink-0 rounded-full p-1 hover:bg-card/60"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <main id="main" className="flex flex-col">
        {/* 2. Hero */}
        <section className="mx-auto grid w-full max-w-5xl items-center gap-8 px-4 pt-10 pb-12 sm:px-6 sm:pt-14 md:grid-cols-[1.1fr_0.9fr] md:py-16">
          <div className="flex flex-col gap-5">
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-[#FFBA38]/35 px-3.5 py-1 text-xs font-extrabold tracking-wider text-[#2C1A12] uppercase">
              Ongoing 3-day training + lifetime mentorship •{' '}
              {FLASH_SALE_OFFER.instructorName}
            </p>
            <h1 className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
              Don&apos;t carry 2026&apos;s money complaint into 2027.
            </h1>
            <p className="text-lg leading-relaxed text-pretty text-foreground/85 sm:text-xl">
              Learn AI animation from scratch and build a skill people hire for. Join the ongoing training today.
            </p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => openCheckout('hero')}
                className={cn(
                  buttonVariants({ size: 'lg' }),
                  'h-13 gap-2 rounded-full px-7 text-base font-extrabold shadow-sm',
                )}
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
              <a
                href="#whats-inside"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'h-13 rounded-full px-6 text-base font-semibold',
                )}
              >
                See what you will learn
              </a>
            </div>
          </div>

          <div className="relative aspect-video overflow-hidden rounded-[28px_14px_32px_16px] border border-border bg-card shadow-sm">
            <Image
              src="/images/editorial/story-studio.jpg"
              alt="AI Animation Starter studio workspace preview"
              fill
              priority
              sizes="(min-width: 768px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>

        {/* 3. The Pain & 4. The Cost of Waiting */}
        <section className="border-y border-border bg-card/70">
          <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-16">
            <article className="flex flex-col gap-4 rounded-[28px_14px_30px_14px] border border-border bg-[#FAF5EE] p-6 sm:p-8">
              <span className="inline-flex w-fit rounded-full bg-[#E86A58] px-3 py-1 text-xs font-bold tracking-wider text-[#FAF5EE] uppercase">
                The cycle
              </span>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">You know this feeling.</h2>
              <p className="text-lg leading-relaxed text-foreground/85 sm:text-xl">
                Every January you promise yourself this year will be different. Every month, something says wait. Wait
                for the right time. Wait for money first. Now it is December, and you are saying the same sentence
                again: money is tight.
              </p>
            </article>

            <article className="flex flex-col gap-4 rounded-[14px_30px_14px_28px] bg-[#2C1A12] p-6 text-[#FAF5EE] sm:p-8">
              <span className="inline-flex w-fit rounded-full bg-[#FFBA38] px-3 py-1 text-xs font-bold tracking-wider text-[#2C1A12] uppercase">
                The gap
              </span>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Waiting is not free.</h2>
              <p className="text-lg leading-relaxed text-[#FAF5EE]/90 sm:text-xl">
                While you wait for the perfect moment, other people with less time than you are learning, posting, and
                getting noticed. The gap does not shout. It grows quietly, month after month.
              </p>
            </article>
          </div>
        </section>

        {/* 5. Two Versions of You */}
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 md:py-16">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            December 2027. Which one are you?
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <article className="flex flex-col gap-3 rounded-[28px_12px_28px_14px] border border-border bg-card p-6 sm:p-8">
              <span className="inline-flex w-fit rounded-full bg-muted px-3 py-1 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Version A
              </span>
              <p className="font-display text-2xl leading-snug font-bold text-foreground">
                Same phone. Same worry. Same sentence. Another year of waiting.
              </p>
            </article>

            <article className="group relative flex flex-col gap-3 overflow-hidden rounded-[14px_30px_14px_28px] bg-[#3DA872]/20 border-2 border-[#3DA872]/50 p-6 sm:p-8">
              <CreativeBlob
                variant={1}
                className="absolute -right-8 -bottom-10 size-36 text-[#3DA872]/25"
                accentClassName="fill-[#FFBA38]"
              />
              <span className="relative inline-flex w-fit rounded-full bg-[#173A2B] px-3 py-1 text-xs font-bold tracking-wider text-[#FAF5EE] uppercase">
                Version B
              </span>
              <p className="relative font-display text-2xl leading-snug font-bold text-[#173A2B]">
                A skill you built. A small portfolio. People asking: who made this?
              </p>
            </article>
          </div>
        </section>

        {/* 6. What You Will Learn */}
        <section id="whats-inside" className="scroll-mt-16 border-y border-border bg-card/70">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 md:py-16">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Curriculum</p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                From zero to your first animated story.
              </h2>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2">
              {learnBullets.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-2xs"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#CFEFE0] text-[#173A2B]"
                  >
                    <Check className="size-4" />
                  </span>
                  <span className="text-lg font-medium leading-snug text-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 7. Your Journey (3 days + lifetime mentorship) */}
        <section className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 md:py-16">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">Your roadmap</p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              What the 3 days and beyond can look like.
            </h2>
          </div>

          <ul className="grid gap-6 md:grid-cols-3">
            {journeySteps.map((stage) => (
              <li key={stage.step} className={cn('flex flex-col gap-3 p-6 shadow-xs sm:p-7', stage.cardClassName)}>
                <span className="text-xs font-extrabold tracking-[0.14em] uppercase opacity-75">{stage.step}</span>
                <h3 className="font-display text-2xl font-extrabold">{stage.title}</h3>
                <p className="text-base leading-relaxed opacity-90">{stage.detail}</p>
              </li>
            ))}
          </ul>

          {/* 8. Who It Is For */}
          <div className="rounded-[24px_12px_28px_14px] border border-border bg-[#F3DFCE] p-6 sm:p-8">
            <p className="text-xs font-extrabold tracking-[0.14em] text-[#2C1A12]/75 uppercase">Who it is for</p>
            <p className="mt-2 font-display text-xl leading-relaxed font-bold text-[#2C1A12] sm:text-2xl">
              Beginners. No drawing skill needed. You need a phone or laptop, internet, and the willingness to practice
              every week.
            </p>
          </div>
        </section>

        {/* 9. Price Box */}
        <section className="border-y border-border bg-[#22384E] text-[#FAF5EE]">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-14 text-center sm:px-6">
            <p className="rounded-full bg-[#FFBA38] px-4 py-1 text-xs font-extrabold tracking-[0.14em] text-[#2C1A12] uppercase">
              {FLASH_SALE_OFFER.productName}
            </p>

            {pricing.isFlashActive ? (
              <div className="flex flex-col items-center gap-2">
                <p className="text-lg text-[#FAF5EE]/80 line-through">Normal price: {formatNaira(20000)}</p>
                <p className="font-display text-5xl font-extrabold text-[#FFBA38] sm:text-6xl">
                  Year-end price: {formatNaira(10000)}
                </p>
                {countdown ? (
                  <p className="mt-1 font-mono text-sm font-bold text-[#FAF5EE]/90">
                    Ends Dec 31, 11:59 PM WAT • {countdown.days}d : {pad2(countdown.hours)}h :{' '}
                    {pad2(countdown.minutes)}m : {pad2(countdown.seconds)}s
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <p className="text-base font-bold text-[#FFBA38]">The year-end price has ended.</p>
                <p className="font-display text-5xl font-extrabold text-[#FAF5EE] sm:text-6xl">
                  Price: {formatNaira(20000)}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => openCheckout('price_box')}
              className={cn(
                buttonVariants({ size: 'lg' }),
                'h-14 w-full max-w-sm gap-2 rounded-full bg-primary px-8 text-lg font-extrabold text-primary-foreground shadow-md hover:bg-primary-hover',
              )}
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>

            <p className="flex items-center gap-1.5 text-xs text-[#FAF5EE]/80">
              <Lock className="size-3.5" aria-hidden="true" />
              Secure checkout via Paystack
            </p>
          </div>
        </section>

        {/* 10. Honest Promise & Refund Policy */}
        <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-12 sm:px-6 md:py-16">
          <div className="rounded-[28px_14px_28px_14px] border border-border bg-card p-6 sm:p-8">
            <p className="text-xs font-extrabold tracking-[0.14em] text-primary uppercase">Honest promise</p>
            <p className="mt-3 text-lg leading-relaxed text-foreground sm:text-xl">
              I do not promise a fixed income. What you earn depends on your effort, consistency, and the market. What I
              promise: you will learn the full process, step by step.
            </p>
            <p className="mt-4 border-t border-border pt-4 text-base font-bold text-foreground">
              Refund policy: {FLASH_SALE_OFFER.refundPolicyShort}
            </p>
          </div>

          {/* 11. FAQ */}
          <div className="flex flex-col gap-4 pt-4">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Questions answered</h2>
            <ul className="flex flex-col gap-3">
              {faqItems.map((faq) => (
                <li key={faq.question} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <h3 className="font-display text-xl font-bold text-foreground">{faq.question}</h3>
                  <p className="mt-2 text-base leading-relaxed text-foreground/85 sm:text-lg">{faq.answer}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 12. Final Call to Action */}
        <section className="border-t border-border bg-[#FAF5EE]">
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-6 px-4 py-14 text-center sm:px-6">
            <h2 className="font-display text-3xl leading-tight font-extrabold text-balance sm:text-5xl">
              Complain in 2026 if you must. Don&apos;t carry it into 2027.
            </h2>
            <button
              type="button"
              onClick={() => openCheckout('final_cta')}
              className={cn(
                buttonVariants({ size: 'lg' }),
                'h-14 w-full max-w-sm gap-2 rounded-full px-8 text-lg font-extrabold shadow-sm',
              )}
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      {/* 13. Funnel Footer */}
      <footer className="border-t border-border bg-card px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-center text-sm text-muted-foreground sm:flex-row sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold text-foreground/85">
            <Link href="/privacy" className="underline-offset-4 hover:underline">
              Privacy Notice
            </Link>
            <Link href="/terms" className="underline-offset-4 hover:underline">
              Terms
            </Link>
            <Link href="/refund-policy" className="underline-offset-4 hover:underline">
              Refund Policy
            </Link>
          </div>
          <p>
            Contact:{' '}
            <a href={`mailto:${FLASH_SALE_OFFER.supportEmail}`} className="font-semibold text-foreground hover:underline">
              {FLASH_SALE_OFFER.supportEmail}
            </a>{' '}
            • WhatsApp {FLASH_SALE_OFFER.supportWhatsapp}
          </p>
        </div>
      </footer>

      {/* Sticky Mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 p-3 shadow-lg sm:hidden">
        <button
          type="button"
          onClick={() => openCheckout('sticky_mobile')}
          className={cn(
            buttonVariants({ size: 'lg' }),
            'h-12 w-full gap-2 rounded-full text-base font-extrabold shadow-sm',
          )}
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      {/* Checkout Modal */}
      {showCheckoutModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-dialog-title"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isPending) {
              setShowCheckoutModal(false)
            }
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/60 sm:items-center sm:p-4"
        >
          <div className="flex max-h-[92dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-3xl border border-border bg-card p-6 shadow-2xl sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <p className="text-xs font-extrabold tracking-wider text-primary uppercase">
                  {FLASH_SALE_OFFER.productName}
                </p>
                <h2 id="checkout-dialog-title" className="font-display text-2xl font-extrabold text-foreground">
                  Complete enrollment ({pricing.amountFormatted})
                </h2>
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowCheckoutModal(false)}
                aria-label="Close checkout"
                className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCheckoutSubmit} aria-busy={isPending} noValidate className="flex flex-col gap-4">
              <input type="hidden" name="utmSource" value={utm.utmSource ?? ''} />
              <input type="hidden" name="utmMedium" value={utm.utmMedium ?? ''} />
              <input type="hidden" name="utmCampaign" value={utm.utmCampaign ?? ''} />
              <input type="hidden" name="utmContent" value={utm.utmContent ?? ''} />
              <input type="hidden" name="referrer" value={utm.referrer ?? ''} />

              <TextField
                id="checkout-full-name"
                name="fullName"
                type="text"
                autoComplete="name"
                label="Full name"
                placeholder="Your full name"
                required
                disabled={isPending}
                errors={fieldErrors.fullName}
              />

              <TextField
                id="checkout-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                label="Email address"
                placeholder="you@example.com"
                required
                disabled={isPending}
                errors={fieldErrors.email}
              />

              <TextField
                id="checkout-whatsapp"
                name="whatsapp"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                label="WhatsApp number"
                placeholder="e.g. 08012345678"
                required
                disabled={isPending}
                errors={fieldErrors.whatsapp}
              />

              <div className="rounded-xl border border-border bg-background p-3 text-xs leading-relaxed text-muted-foreground">
                <p className="flex items-center gap-1.5 font-bold text-foreground">
                  <ShieldCheck className="size-4 text-success" aria-hidden="true" />
                  Privacy Notice
                </p>
                <p className="mt-1">
                  We collect your name, email, WhatsApp number, and payment reference solely to confirm enrollment and
                  deliver course access. Your details are deleted on request at {FLASH_SALE_OFFER.supportEmail}.
                </p>
              </div>

              <CheckboxField
                id="checkout-agreed"
                name="agreed"
                disabled={isPending}
                label="I agree to the Terms and Privacy Notice."
                errors={fieldErrors.agreed}
              />

              <HoneypotField />

              {checkoutError ? (
                <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm font-medium text-destructive">
                  {checkoutError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isPending}
                className={cn(
                  buttonVariants({ size: 'lg' }),
                  'h-12 w-full rounded-full text-base font-extrabold shadow-sm',
                )}
              >
                {isPending ? 'Connecting to Paystack...' : `Pay ${pricing.amountFormatted} with Paystack`}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )
}
