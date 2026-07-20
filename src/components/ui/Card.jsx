import { forwardRef } from 'react'
import { cn } from '@/lib/cn'

/**
 * Card — 卡片容器
 * @param {boolean} hoverable  加上 hover:shadow-lift 過渡
 */
export const Card = forwardRef(function Card(
  { hoverable = false, className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'bg-surface rounded-2xl shadow-card border border-border overflow-hidden',
        hoverable &&
          'transition-shadow duration-300 hover:shadow-lift',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
})

export function CardHeader({ className, children, ...props }) {
  return (
    <div className={cn('px-5 pt-5 pb-3', className)} {...props}>
      {children}
    </div>
  )
}

export function CardBody({ className, children, ...props }) {
  return (
    <div className={cn('px-5 py-3', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ className, children, ...props }) {
  return (
    <div
      className={cn('px-5 pt-3 pb-5 border-t border-border', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
