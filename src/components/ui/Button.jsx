import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

const variants = {
  primary:
    'bg-primary text-primary-foreground hover:bg-primary-dark shadow-soft',
  secondary:
    'bg-muted text-foreground hover:bg-border',
  outline:
    'border border-border bg-surface text-foreground hover:bg-muted',
  ghost:
    'bg-transparent text-foreground hover:bg-muted',
  danger:
    'bg-danger text-white hover:bg-danger/90 shadow-soft',
}

const sizes = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-base gap-2 rounded-xl',
}

const iconSize = { sm: 16, md: 18, lg: 20 }

/**
 * Button — 主要互動元件
 * @param {'primary'|'secondary'|'outline'|'ghost'|'danger'} variant
 * @param {'sm'|'md'|'lg'} size
 * @param {boolean} loading  顯示 spinner 並 disabled
 * @param {React.ComponentType} leftIcon  lucide 圖示元件
 * @param {boolean} fullWidth
 */
const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    leftIcon: LeftIcon,
    fullWidth = false,
    disabled = false,
    className,
    children,
    type = 'button',
    ...props
  },
  ref,
) {
  const isDisabled = disabled || loading
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center font-medium cursor-pointer select-none',
        'transition-colors duration-200',
        'focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 size={iconSize[size]} className="animate-spin" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon size={iconSize[size]} aria-hidden="true" />
      )}
      {children}
    </button>
  )
})

export default Button
