import { FLASH_SALE_OFFER, formatNaira } from '@/lib/flash-sale-config'

export async function sendFlashSaleConfirmationEmail(input: {
  toEmail: string
  fullName: string
  amountNgn: number
  reference: string
  paidAtIso: string
}): Promise<{ ok: boolean }> {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim()
  if (!apiKey) {
    return { ok: false }
  }

  const fromEmail = (process.env.RESEND_FROM_EMAIL ?? 'ITU SKITS <onboarding@resend.dev>').trim()
  const amountText = formatNaira(input.amountNgn)
  const paidDate = new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  }).format(new Date(input.paidAtIso))

  const textBody = [
    `Hi ${input.fullName},`,
    '',
    `You're in. Welcome to ${FLASH_SALE_OFFER.productName}.`,
    '',
    'PAYMENT RECEIPT',
    `Product: ${FLASH_SALE_OFFER.productName}`,
    `Amount paid: ${amountText} NGN`,
    `Reference: ${input.reference}`,
    `Date (WAT): ${paidDate}`,
    '',
    'YOUR NEXT STEPS',
    `1. Join the private WhatsApp group right away: ${FLASH_SALE_OFFER.whatsappGroupUrl}`,
    '2. Training runs for 3 days (live and recorded) with lifetime mentorship and access.',
    `3. Need help? Reply to ${FLASH_SALE_OFFER.supportEmail} or message WhatsApp support on ${FLASH_SALE_OFFER.supportWhatsapp}.`,
    '',
    `Made with care by ${FLASH_SALE_OFFER.instructorName}`,
  ].join('\n')

  const htmlBody = `
    <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; color: #2c1a12; background: #faf5ee; padding: 24px; border-radius: 16px;">
      <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #e86a58; margin: 0 0 8px;">ITU SKITS</p>
      <h1 style="font-size: 28px; margin: 0 0 12px;">You're in. Welcome.</h1>
      <p style="font-size: 16px; line-height: 1.6; margin: 0 0 20px;">Hi ${escapeHtml(input.fullName)}, thank you for enrolling in <strong>${escapeHtml(FLASH_SALE_OFFER.productName)}</strong>.</p>
      <div style="background: #ffffff; border: 1px solid #eadbce; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
        <p style="font-size: 12px; font-weight: 700; text-transform: uppercase; margin: 0 0 8px;">Payment Receipt</p>
        <p style="margin: 4px 0;"><strong>Amount:</strong> ${escapeHtml(amountText)} NGN</p>
        <p style="margin: 4px 0;"><strong>Reference:</strong> ${escapeHtml(input.reference)}</p>
        <p style="margin: 4px 0;"><strong>Date (WAT):</strong> ${escapeHtml(paidDate)}</p>
      </div>
      <h2 style="font-size: 18px; margin: 0 0 8px;">Next steps</h2>
      <ol style="font-size: 15px; line-height: 1.6; padding-left: 20px; margin: 0 0 20px;">
        <li>Join the cohort WhatsApp group: <a href="${escapeHtml(FLASH_SALE_OFFER.whatsappGroupUrl)}" style="color: #e86a58; font-weight: 700;">Join WhatsApp group</a></li>
        <li>Training runs across 3 days (live and recorded) with lifetime mentorship and access.</li>
        <li>Support: ${escapeHtml(FLASH_SALE_OFFER.supportEmail)} or WhatsApp ${escapeHtml(FLASH_SALE_OFFER.supportWhatsapp)}.</li>
      </ol>
    </div>
  `

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [input.toEmail],
        reply_to: FLASH_SALE_OFFER.supportEmail,
        subject: `You're in: ${FLASH_SALE_OFFER.productName} Receipt`,
        text: textBody,
        html: htmlBody,
      }),
      cache: 'no-store',
    })

    return { ok: response.ok }
  } catch {
    return { ok: false }
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
