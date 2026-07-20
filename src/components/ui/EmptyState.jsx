import { cn } from '@/lib/cn'

/**
 * EmptyState — 空狀態(置中,插畫感)
 * @param {React.ComponentType} icon  lucide 圖示元件
 * @param {React.ReactNode} title
 * @param {React.ReactNode} [description]
 * @param {React.ReactNode} [action]  通常放 Button
 */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  ...props
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-14 px-6',
        className,
      )}
      {...props}
    >
      {Icon && (
        <div className="mb-4 grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-primary/15 to-accent/15">
          <Icon size={30} className="text-primary" aria-hidden="true" />
        </div>
      )}
      {title && (
        <h3 className="font-serif text-lg font-semibold text-foreground">
          {title}
        </h3>
      )}
      {description && (
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
