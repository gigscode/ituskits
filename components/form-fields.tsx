import { Check, CircleAlert } from 'lucide-react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import type { FormResult } from '@/lib/form-result'
import { cn } from '@/lib/utils'

const controlClassName =
  'mt-2 block w-full rounded-md border border-input bg-card px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:opacity-50'

type FieldShellProps = {
  id: string
  label: string
  hint?: string
  errors?: string[]
  children: ReactNode
}

function describedBy(id: string, hint?: string, errors?: string[]): string | undefined {
  const ids = [hint ? `${id}-hint` : null, errors?.length ? `${id}-error` : null].filter(
    (value): value is string => value !== null,
  )
  return ids.length > 0 ? ids.join(' ') : undefined
}

function FieldShell({ id, label, hint, errors, children }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {errors?.length ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-destructive">
          {errors[0]}
        </p>
      ) : null}
    </div>
  )
}

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  label: string
  hint?: string
  errors?: string[]
}

export function TextField({ id, label, hint, errors, className, ...inputProps }: TextFieldProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} errors={errors}>
      <input
        id={id}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={describedBy(id, hint, errors)}
        className={cn(controlClassName, className)}
        {...inputProps}
      />
    </FieldShell>
  )
}

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  id: string
  label: string
  hint?: string
  errors?: string[]
}

export function TextAreaField({ id, label, hint, errors, className, ...textareaProps }: TextAreaFieldProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} errors={errors}>
      <textarea
        id={id}
        rows={5}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={describedBy(id, hint, errors)}
        className={cn(controlClassName, 'resize-y', className)}
        {...textareaProps}
      />
    </FieldShell>
  )
}

type SelectOption = { value: string; label: string }

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  id: string
  label: string
  options: SelectOption[]
  placeholder?: string
  hint?: string
  errors?: string[]
}

export function SelectField({
  id,
  label,
  options,
  placeholder,
  hint,
  errors,
  className,
  ...selectProps
}: SelectFieldProps) {
  return (
    <FieldShell id={id} label={label} hint={hint} errors={errors}>
      <select
        id={id}
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={describedBy(id, hint, errors)}
        className={cn(controlClassName, 'pr-8', className)}
        {...selectProps}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}

type CheckboxFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  id: string
  label: string
  errors?: string[]
}

export function CheckboxField({ id, label, errors, ...inputProps }: CheckboxFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          aria-invalid={errors?.length ? true : undefined}
          aria-describedby={errors?.length ? `${id}-error` : undefined}
          className="mt-1 size-4 shrink-0 accent-primary"
          {...inputProps}
        />
        <label htmlFor={id} className="text-sm leading-relaxed text-foreground">
          {label}
        </label>
      </div>
      {errors?.length ? (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {errors[0]}
        </p>
      ) : null}
    </div>
  )
}

// Hidden from people and assistive technology; simple bots fill every field and are rejected on the server.
export function HoneypotField() {
  return (
    <div className="hidden" aria-hidden="true">
      <label>
        Leave this field empty
        <input type="text" name="website_url" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}

export function FormStatus({ result }: { result: FormResult }) {
  if (result.status === 'idle') return null

  if (result.status === 'success') {
    return (
      <p role="status" className="flex items-start gap-3 rounded-md border border-success bg-card p-4 text-foreground">
        <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
        <span>{result.message}</span>
      </p>
    )
  }

  return (
    <p role="alert" className="flex items-start gap-3 rounded-md border border-destructive bg-card p-4 text-foreground">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
      <span>{result.message}</span>
    </p>
  )
}
