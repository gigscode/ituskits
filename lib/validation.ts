import { z } from 'zod'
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
