'use server'

import { z } from 'zod'
import type { FormResult } from '@/lib/form-result'
import { saveSubmission, SUBMISSION_NOT_CONFIGURED_MESSAGE, type SubmissionKind } from '@/lib/submissions'
import { contactSchema, newsletterSchema, partnershipSchema } from '@/lib/validation'

const SUSPECTED_SPAM_MESSAGE = 'We could not send that. Please try again.'

async function processSubmission(
  kind: SubmissionKind,
  schema: z.ZodType,
  formData: FormData,
  successMessage: string,
): Promise<FormResult> {
  if (String(formData.get('website_url') ?? '') !== '') {
    return { status: 'error', message: SUSPECTED_SPAM_MESSAGE }
  }

  const parsed = schema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Please check the highlighted fields.',
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    }
  }

  const saved = await saveSubmission(kind, parsed.data)
  if (!saved.ok) {
    return { status: 'error', message: SUBMISSION_NOT_CONFIGURED_MESSAGE }
  }

  return { status: 'success', message: successMessage }
}

export async function submitNewsletterSignup(formData: FormData): Promise<FormResult> {
  return processSubmission(
    'subscriber',
    newsletterSchema,
    formData,
    'Thanks for subscribing. New stories and updates will reach you here.',
  )
}

export async function submitPartnershipEnquiry(formData: FormData): Promise<FormResult> {
  return processSubmission(
    'partnership_enquiry',
    partnershipSchema,
    formData,
    'Thanks for your enquiry. The ITU SKITS team will get back to you.',
  )
}

export async function submitContactEnquiry(formData: FormData): Promise<FormResult> {
  return processSubmission(
    'contact_enquiry',
    contactSchema,
    formData,
    'Thanks for getting in touch. We will reply to the email address you provided.',
  )
}
