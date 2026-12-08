'use client'

import { submitContactEnquiry } from '@/app/actions/submit'
import {
  FormStatus,
  HoneypotField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'
import { trackEvent } from '@/lib/analytics'
import { contactEnquiryTypeOptions } from '@/lib/enquiry-options'
import { useFormSubmission } from '@/lib/use-form-submission'
import { cn } from '@/lib/utils'

export function ContactForm() {
  const { result, isPending, submitForm, fieldErrors } = useFormSubmission(submitContactEnquiry, () =>
    trackEvent('contact_enquiry_submit'),
  )

  return (
    <form onSubmit={submitForm} aria-busy={isPending} className="grid gap-5 sm:grid-cols-2">
      <TextField id="contact-name" name="name" autoComplete="name" label="Your name" required errors={fieldErrors?.name} />
      <TextField
        id="contact-email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        label="Email address"
        required
        errors={fieldErrors?.email}
      />
      <div className="sm:col-span-2">
        <SelectField
          id="contact-type"
          name="enquiryType"
          label="What is your enquiry about?"
          options={contactEnquiryTypeOptions}
          placeholder="Choose an enquiry type"
          required
          errors={fieldErrors?.enquiryType}
        />
      </div>
      <div className="sm:col-span-2">
        <TextAreaField
          id="contact-message"
          name="message"
          label="Message"
          required
          errors={fieldErrors?.message}
        />
      </div>
      <HoneypotField />
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isPending}
          className={cn(buttonVariants({ size: 'lg' }), 'h-11 w-full px-6 text-base sm:w-auto')}
        >
          {isPending ? 'Sending…' : 'Send message'}
        </button>
      </div>
      <div className="sm:col-span-2">
        <FormStatus result={result} />
      </div>
    </form>
  )
}
