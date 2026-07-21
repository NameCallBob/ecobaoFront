import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'

const config = {
  success: {
    Icon: CheckCircle2,
    accent: 'text-success',
    ring: 'border-success/30',
  },
  error: {
    Icon: AlertCircle,
    accent: 'text-danger',
    ring: 'border-danger/30',
  },
  info: {
    Icon: Info,
    accent: 'text-info',
    ring: 'border-info/30',
  },
}

/**
 * ToastItem — Toast 視覺呈現(不接 context)
 * @param {'success'|'error'|'info'} type
 * @param {React.ReactNode} title
 * @param {React.ReactNode} [description]
 * @param {() => void} [onClose]
 */
export default function ToastItem({
  type = 'info',
  title,
  description,
  onClose,
  className,
  ...props
}) {
  const { Icon, accent, ring } = config[type] || config.info
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-auto flex items-start gap-3 w-full max-w-sm',
        'bg-surface border rounded-2xl shadow-lift px-4 py-3.5',
        ring,
        className,
      )}
      {...props}
    >
      <Icon size={20} className={cn('shrink-0 mt-0.5', accent)} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && (
          <p className="text-sm font-medium text-foreground">{title}</p>
        )}
        {description && (
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="關閉通知"
          className="shrink-0 -mr-1 -mt-0.5 grid h-7 w-7 place-items-center rounded-full text-muted-foreground cursor-pointer transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none"
        >
          <X size={15} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
