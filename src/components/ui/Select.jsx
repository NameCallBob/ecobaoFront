import { forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Select — 樣式化原生下拉(含 label / error)
 * @param {Array<{value,label}>} [options]  可用 options 陣列或直接傳 children <option>
 */
const Select = forwardRef(function Select(
  {
    label,
    error,
    helper,
    required = false,
    id,
    options,
    placeholder,
    className,
    containerClassName,
    children,
    ...props
  },
  ref,
) {
  const autoId = useId()
  const selectId = id || autoId
  const errorId = `${selectId}-error`
  const helperId = `${selectId}-helper`
  return (
    <div className={cn('w-full', containerClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block mb-1.5 text-sm font-medium text-foreground"
        >
          {label}
          {required && <span className="text-danger ml-0.5" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(error && errorId, helper && helperId) || undefined}
          className={cn(
            'w-full h-11 pl-3.5 pr-10 rounded-xl bg-surface text-foreground text-sm appearance-none cursor-pointer',
            'border border-border',
            'transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
            'disabled:opacity-60 disabled:cursor-not-allowed',
            error && 'border-danger focus:ring-danger',
            className,
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options
            ? options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))
            : children}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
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

export default Select
