'use client'

import { submitNewsletterSignup } from '@/app/actions/submit'
import { CheckboxField, FormStatus, HoneypotField, TextField } from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'
import { trackEvent } from '@/lib/analytics'
import { useFormSubmission } from '@/lib/use-form-submission'
import { cn } from '@/lib/utils'

export function NewsletterForm() {
  const { result, isPending, submitForm, fieldErrors } = useFormSubmission(submitNewsletterSignup, () =>
    trackEvent('newsletter_signup'),
  )

  return (
    <form onSubmit={submitForm} aria-busy={isPending} className="flex flex-col gap-5">
      <TextField
        id="newsletter-email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        label="Email address"
        placeholder="you@example.com"
        required
        errors={fieldErrors?.email}
      />
      <CheckboxField
        id="newsletter-consent"
        name="consent"
        label="Yes, send me new stories, special releases and updates from the ITU SKITS universe. I can unsubscribe at any time."
        errors={fieldErrors?.consent}
      />
      <HoneypotField />
      <div>
        <button
          type="submit"
          disabled={isPending}
          className={cn(buttonVariants({ size: 'lg' }), 'h-11 w-full px-6 text-base sm:w-auto')}
        >
          {isPending ? 'Sending…' : 'Get updates'}
        </button>
      </div>
      <FormStatus result={result} />
    </form>
  )
}
