import { cn } from '@/lib/cn'

const variants = {
  primary: 'bg-primary/10 text-primary',
  accent: 'bg-accent/10 text-accent',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger',
  neutral: 'bg-muted text-muted-foreground',
}

const sizes = {
  sm: 'text-xs px-2 py-0.5 gap-1',
  md: 'text-sm px-2.5 py-1 gap-1.5',
}

/**
 * Badge — 標籤 / 狀態徽章
 * @param {'primary'|'accent'|'success'|'warning'|'danger'|'neutral'} variant
 * @param {'sm'|'md'} size
 */
export default function Badge({
  variant = 'neutral',
  size = 'sm',
  className,
  children,
  ...props
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium leading-none whitespace-nowrap',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  )
}
