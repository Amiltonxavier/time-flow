import { isValidElement, cloneElement, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import { Label } from './label'

export interface FormFieldProps {
  name: string
  label?: string
  required?: boolean
  hint?: string
  error?: string
  className?: string
  children: ReactNode
}

export function FormField({ name, label, required, hint, error, className, children }: FormFieldProps) {
  const errorMessage = error ?? undefined
  const describedBy =
    !errorMessage && hint ? `${name}-hint` : errorMessage ? `${name}-error` : undefined
  const field = isValidElement(children)
    ? cloneElement(children as ReactElement<{ id?: string; 'aria-describedby'?: string }>, {
        id: name,
        'aria-describedby': describedBy
      })
    : children

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {label && (
        <Label htmlFor={name}>
          {label}
          {required && (
            <span className="ml-0.5 text-error" aria-hidden>
              *
            </span>
          )}
        </Label>
      )}
      {field}
      {hint && !errorMessage && (
        <p id={`${name}-hint`} className="text-body-sm text-muted">
          {hint}
        </p>
      )}
      {errorMessage && (
        <p id={`${name}-error`} role="alert" className="text-caption text-error">
          {errorMessage}
        </p>
      )}
    </div>
  )
}
