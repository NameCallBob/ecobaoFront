import { forwardRef, useId } from 'react'
import { cn } from '@/lib/cn'

/**
 * Textarea — 多行輸入(含 label / error / helper / required)
 */
const Textarea = forwardRef(function Textarea(
  {
    label,
    error,
    helper,
    required = false,
    id,
    rows = 4,
    className,
    containerClassName,
    ...props
  },
  ref,
) {
  const autoId = useId()
  const inputId = id || autoId
  const errorId = `${inputId}-error`
  const helperId = `${inputId}-helper`
  return (
    <div className={cn('w-full', containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block mb-1.5 text-sm font-medium text-foreground"
        >
          {label}
          {required && <span className="text-danger ml-0.5" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={cn(error && errorId, helper && helperId) || undefined}
        className={cn(
          'w-full px-3.5 py-2.5 rounded-xl bg-surface text-foreground text-sm resize-y',
          'border border-border placeholder:text-muted-foreground',
          'transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
          'disabled:opacity-60 disabled:cursor-not-allowed',
          error && 'border-danger focus:ring-danger',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      ) : helper ? (
        <p id={helperId} className="mt-1.5 text-sm text-muted-foreground">
          {helper}
        </p>
      ) : null}
    </div>
  )
})

export default Textarea
