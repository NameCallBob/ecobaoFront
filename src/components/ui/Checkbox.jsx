import { forwardRef, useId } from 'react'
import { cn } from '@/lib/cn'

/**
 * Checkbox — 勾選框(label 綁定)
 */
const Checkbox = forwardRef(function Checkbox(
  { label, id, className, containerClassName, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id || autoId
  return (
    <label
      htmlFor={inputId}
      className={cn(
        'inline-flex items-center gap-2.5 cursor-pointer select-none group',
        containerClassName,
      )}
    >
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        className={cn(
          'h-5 w-5 shrink-0 rounded-md border border-border bg-surface cursor-pointer',
          'text-primary accent-primary',
          'transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background',
          className,
        )}
        {...props}
      />
      {label && (
        <span className="text-sm text-foreground">{label}</span>
      )}
    </label>
  )
})

export default Checkbox
