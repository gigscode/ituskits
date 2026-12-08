'use client'

import { submitPartnershipEnquiry } from '@/app/actions/submit'
import {
  CheckboxField,
  FormStatus,
  HoneypotField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/form-fields'
import { buttonVariants } from '@/components/ui/button'
import { trackEvent } from '@/lib/analytics'
import { budgetRangeOptions, partnershipTypeOptions } from '@/lib/enquiry-options'
import { useFormSubmission } from '@/lib/use-form-submission'
import { cn } from '@/lib/utils'

export function PartnershipForm() {
  const { result, isPending, submitForm, fieldErrors } = useFormSubmission(submitPartnershipEnquiry, () =>
    trackEvent('partnership_enquiry_submit'),
  )

  return (
    <form onSubmit={submitForm} aria-busy={isPending} className="grid gap-5 sm:grid-cols-2">
      <TextField id="partnership-name" name="name" autoComplete="name" label="Your name" required errors={fieldErrors?.name} />
      <TextField
        id="partnership-work-email"
        name="workEmail"
        type="email"
        autoComplete="email"
        inputMode="email"
        label="Work email"
        required
        errors={fieldErrors?.workEmail}
      />
      <TextField
        id="partnership-company"
        name="company"
        autoComplete="organization"
        label="Company or brand"
        required
        errors={fieldErrors?.company}
      />
      <TextField
        id="partnership-website"
        name="website"
        type="url"
        inputMode="url"
        autoComplete="url"
        label="Website (optional)"
        placeholder="https://"
        errors={fieldErrors?.website}
      />
      <SelectField
        id="partnership-type"
        name="partnershipType"
        label="Partnership type"
        options={partnershipTypeOptions}
        placeholder="Choose a partnership type"
        required
        errors={fieldErrors?.partnershipType}
      />
      <SelectField
        id="partnership-budget"
        name="budgetRange"
        label="Estimated budget range (optional)"
        options={budgetRangeOptions}
        errors={fieldErrors?.budgetRange}
      />
      <div className="sm:col-span-2">
        <TextAreaField
          id="partnership-description"
          name="projectDescription"
          label="Project description"
          hint="Tell us what you have in mind, who it is for and what success looks like."
          required
          errors={fieldErrors?.projectDescription}
        />
      </div>
      <TextField
        id="partnership-timeline"
        name="timeline"
        label="Timeline (optional)"
        placeholder="For example, launch in Q2"
        errors={fieldErrors?.timeline}
      />
      <div className="sm:col-span-2">
        <CheckboxField
          id="partnership-consent"
          name="consent"
          label="I agree that ITU SKITS may store these details to respond to my enquiry. Read the privacy policy for how enquiry details are handled."
          errors={fieldErrors?.consent}
        />
      </div>
      <HoneypotField />
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isPending}
          className={cn(buttonVariants({ size: 'lg' }), 'h-11 w-full px-6 text-base sm:w-auto')}
        >
          {isPending ? 'Sending…' : 'Send partnership enquiry'}
        </button>
      </div>
      <div className="sm:col-span-2">
        <FormStatus result={result} />
      </div>
    </form>
  )
}
