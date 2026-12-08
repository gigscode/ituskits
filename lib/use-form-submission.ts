import { useState, useTransition, type FormEvent } from 'react'
import type { FormResult } from '@/lib/form-result'

// Submits through a server action without a native form action, so the entered values survive a validation error.
export function useFormSubmission(
  submit: (formData: FormData) => Promise<FormResult>,
  onSuccess?: () => void,
) {
  const [result, setResult] = useState<FormResult>({ status: 'idle' })
  const [isPending, startTransition] = useTransition()

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    startTransition(async () => {
      const next = await submit(formData)
      setResult(next)
      if (next.status === 'success') {
        form.reset()
        onSuccess?.()
      }
    })
  }

  return {
    result,
    isPending,
    submitForm,
    fieldErrors: result.status === 'error' ? result.fieldErrors : undefined,
  }
}
