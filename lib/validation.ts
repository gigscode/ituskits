import { z } from 'zod'
import {
  ASK_MAX_LENGTH,
  askTopicOptions,
} from '@/lib/ask-options'
import {
  budgetRangeOptions,
  contactEnquiryTypeOptions,
  partnershipTypeOptions,
} from '@/lib/enquiry-options'

function isOneOf(options: readonly { value: string }[]) {
  return (value: string) => options.some((option) => option.value === value)
}

const emailField = z
  .string()
  .trim()
  .max(254, 'Email must be 254 characters or fewer')
  .pipe(z.email({ error: 'Enter a valid email address' }))

const nameField = z
  .string()
  .trim()
  .min(2, 'Enter your name')
  .max(120, 'Name must be 120 characters or fewer')

const consentField = z.preprocess(
  (value) => value === 'on',
  z.literal(true, 'Please confirm your consent to continue'),
)

const websiteField = z
  .string()
  .trim()
  .max(300, 'Website must be 300 characters or fewer')
  .refine(
    (value) => value === '' || /^https?:\/\/[^\s]+\.[^\s]+$/.test(value),
    'Enter a full website address, starting with https://',
  )

export const newsletterSchema = z.object({
  email: emailField,
  consent: consentField,
})

export const partnershipSchema = z.object({
  name: nameField,
  workEmail: emailField,
  company: z
    .string()
    .trim()
    .min(2, 'Enter your company or brand name')
    .max(160, 'Company name must be 160 characters or fewer'),
  website: websiteField,
  partnershipType: z
    .string()
    .refine(isOneOf(partnershipTypeOptions), 'Choose a partnership type'),
  budgetRange: z
    .string()
    .refine(isOneOf(budgetRangeOptions), 'Choose a budget range from the list'),
  projectDescription: z
    .string()
    .trim()
    .min(20, 'Describe the project in at least 20 characters')
    .max(3000, 'Project description must be 3,000 characters or fewer'),
  timeline: z.string().trim().max(200, 'Timeline must be 200 characters or fewer'),
  consent: consentField,
})

export const contactSchema = z.object({
  name: nameField,
  email: emailField,
  enquiryType: z
    .string()
    .refine(isOneOf(contactEnquiryTypeOptions), 'Choose an enquiry type'),
  message: z
    .string()
    .trim()
    .min(10, 'Tell us a little more (at least 10 characters)')
    .max(3000, 'Message must be 3,000 characters or fewer'),
})

const optionalReplyContactField = z
  .string()
  .trim()
  .max(254, 'Reply contact must be 254 characters or fewer')
  .refine(
    (value) => {
      if (value === '') return true
      const isEmail = z.email().safeParse(value).success
      const digits = value.replace(/\D/g, '')
      const isPhone = /^[\d+\s()-]{7,25}$/.test(value) && digits.length >= 7 && digits.length <= 15
      return isEmail || isPhone
    },
    'Enter a valid email address or WhatsApp number, or leave this blank',
  )

export const askSchema = z.object({
  message: z.preprocess(
    (value) => (typeof value === 'string' ? value : ''),
    z
      .string()
      .trim()
      .min(1, 'Please write something before you send.')
      .max(
        ASK_MAX_LENGTH,
        `Your message is too long. Please shorten it to ${ASK_MAX_LENGTH.toLocaleString()} characters or fewer.`,
      ),
  ),
  topic: z.preprocess(
    (value) => (typeof value === 'string' ? value : ''),
    z.string().refine((value) => value === '' || isOneOf(askTopicOptions)(value), 'Choose a valid topic'),
  ),
  replyContact: z.preprocess(
    (value) => (typeof value === 'string' ? value : ''),
    optionalReplyContactField,
  ),
  agreed: z.preprocess(
    (value) => value === 'on',
    z.literal(true, 'Please tick the box to continue.'),
  ),
})

export const askFollowUpSchema = z.object({
  body: z.preprocess(
    (value) => (typeof value === 'string' ? value : ''),
    z
      .string()
      .trim()
      .min(1, 'Please write something before you send.')
      .max(
        ASK_MAX_LENGTH,
        `Your message is too long. Please shorten it to ${ASK_MAX_LENGTH.toLocaleString()} characters or fewer.`,
      ),
  ),
})

export const flashSaleCheckoutSchema = z.object({
  fullName: nameField,
  email: emailField,
  whatsapp: z
    .string()
    .trim()
    .refine(
      (value) => {
        const digits = value.replace(/\D/g, '')
        return /^[\d+\s()-]{7,25}$/.test(value) && digits.length >= 10 && digits.length <= 15
      },
      'Enter a valid WhatsApp phone number (e.g. 08012345678 or +2348012345678)',
    ),
  agreed: z.preprocess(
    (value) => value === 'on',
    z.literal(true, 'Please agree to the Terms and Privacy Notice to continue.'),
  ),
})
