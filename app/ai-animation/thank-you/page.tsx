import type { Metadata } from 'next'
import Link from 'next/link'
import { Check, CircleAlert } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { getBachsCheckoutSession, isBachsSessionPaid } from '@/lib/bachs'
import { FLASH_SALE_OFFER, formatNaira } from '@/lib/flash-sale-config'
import { confirmOrderPaidIdempotent, getOrderById, type FlashSaleOrder } from '@/lib/flash-sale-db'
import { isPaystackTransactionPaid, verifyPaystackTransaction } from '@/lib/paystack'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Payment Confirmation',
  robots: { index: false, follow: false },
}

type ThankYouPageProps = {
  searchParams: Promise<{
    order?: string
  }>
}

export default async function AiAnimationThankYouPage({ searchParams }: ThankYouPageProps) {
  const params = await searchParams
  const orderId = params.order?.trim() ?? ''

  let order: FlashSaleOrder | null = orderId ? await getOrderById(orderId) : null
  let verificationFailedMessage: string | null = null

  if (!order) {
    verificationFailedMessage = 'We could not find this order reference. Please check the link or contact support.'
  } else if (order.status !== 'paid') {
    if (order.payment_provider === 'paystack') {
      if (!order.payment_reference) {
        verificationFailedMessage = 'Your payment reference is missing. Please contact support.'
      } else {
        const verification = await verifyPaystackTransaction(order.payment_reference)
        if (!verification.ok) {
          verificationFailedMessage =
            'We are still confirming your payment with Paystack. If you were debited, wait a moment and refresh this page.'
        } else if (isPaystackTransactionPaid(verification.transaction, order)) {
          order = await confirmOrderPaidIdempotent(order, verification.transaction.reference)
        } else {
          verificationFailedMessage =
            'Your payment has not been confirmed yet. If you completed a bank transfer, wait a few seconds and refresh, or return to try again.'
        }
      }
    } else if (order.payment_provider === 'bachs') {
      if (!order.bachs_session_id) {
        verificationFailedMessage = 'Your Bachs checkout session is missing. Please contact support.'
      } else {
        const sessionRes = await getBachsCheckoutSession(order.bachs_session_id)
        if (!sessionRes.ok) {
          verificationFailedMessage =
            'We are still confirming your payment with Bachs. If you were debited, wait a moment and refresh this page.'
        } else if (isBachsSessionPaid(sessionRes.session, order.amount_ngn, order.currency)) {
          order = await confirmOrderPaidIdempotent(order, sessionRes.session.id)
        } else {
          verificationFailedMessage =
            'Your payment has not been confirmed yet. If you completed a bank transfer, wait a few seconds and refresh, or return to try again.'
        }
      }
    } else {
      verificationFailedMessage = 'We could not identify this payment provider. Please contact support.'
    }
  }

  if (!order || order.status !== 'paid') {
    return (
      <main id="main" className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-6 px-4 py-16 sm:px-6">
        <div className="flex flex-col gap-4 rounded-[28px_14px_30px_16px] border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#F3DFCE] text-[#2C1A12]">
            <CircleAlert className="size-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-extrabold text-foreground">Confirming your payment</h1>
          <p className="text-lg leading-relaxed text-foreground/85">
            {verificationFailedMessage ?? 'We could not verify this payment yet.'}
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            {orderId ? (
              <Link
                href={`/ai-animation/thank-you?order=${encodeURIComponent(orderId)}`}
                className={cn(buttonVariants({ size: 'lg' }), 'rounded-full px-6 font-bold')}
              >
                Refresh status
              </Link>
            ) : null}
            <Link
              href="/ai-animation"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'rounded-full px-6 font-bold')}
            >
              Back to AI Animation Starter
            </Link>
          </div>
          <p className="border-t border-border pt-4 text-sm text-muted-foreground">
            Need help? Email {FLASH_SALE_OFFER.supportEmail} or WhatsApp {FLASH_SALE_OFFER.supportWhatsapp}.
          </p>
        </div>
      </main>
    )
  }

  return (
    <main id="main" className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-8 px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-6 rounded-[32px_16px_34px_16px] border border-border bg-card p-6 shadow-md sm:p-10">
        <div className="flex size-14 items-center justify-center rounded-full bg-[#CFEFE0] text-[#173A2B]">
          <Check className="size-7" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
            {FLASH_SALE_OFFER.productName}
          </p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            You&apos;re in. Welcome.
          </h1>
          <p className="text-lg leading-relaxed text-foreground/85">
            Thank you, {order.full_name}. Your enrollment is confirmed for our ongoing 3-day training and lifetime
            mentorship.
          </p>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-[#FAF5EE] p-5 sm:p-6">
          <h2 className="font-display text-xl font-extrabold text-foreground">Your next steps</h2>
          <ol className="flex list-decimal flex-col gap-3 pl-5 text-base leading-relaxed text-foreground/90">
            <li>
              <span className="font-semibold">Join the private WhatsApp cohort group right now:</span>
              <div className="mt-2">
                <a
                  href={FLASH_SALE_OFFER.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ size: 'lg' }),
                    'h-12 rounded-full bg-[#3DA872] px-6 text-base font-extrabold text-white hover:bg-[#339362]',
                  )}
                >
                  Join WhatsApp Group
                </a>
              </div>
            </li>
            <li>
              Save or screenshot your payment receipt below (<span className="font-semibold">{order.email}</span>) for
              your records.
            </li>
            <li>
              Need help? Email{' '}
              <a href={`mailto:${FLASH_SALE_OFFER.supportEmail}`} className="font-semibold underline underline-offset-4">
                {FLASH_SALE_OFFER.supportEmail}
              </a>{' '}
              or WhatsApp{' '}
              <a
                href={`https://wa.me/${FLASH_SALE_OFFER.supportWhatsappIntl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline underline-offset-4"
              >
                {FLASH_SALE_OFFER.supportWhatsapp}
              </a>
              .
            </li>
          </ol>
        </div>

        <dl className="grid gap-3 rounded-2xl border border-border bg-background p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-bold uppercase tracking-wider text-muted-foreground">Amount paid</dt>
            <dd className="mt-1 font-display text-lg font-extrabold text-foreground">
              {formatNaira(order.amount_ngn)} NGN
            </dd>
          </div>
          <div>
            <dt className="font-bold uppercase tracking-wider text-muted-foreground">Payment reference</dt>
            <dd className="mt-1 break-all font-mono font-semibold text-foreground">
              {order.payment_reference ?? order.id}
            </dd>
          </div>
        </dl>
      </div>
    </main>
  )
}
