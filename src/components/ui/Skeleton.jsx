import { cn } from '@/lib/cn'

/**
 * Skeleton — 載入骨架(使用 .skeleton 微光 class)
 */
export default function Skeleton({ className, ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn('skeleton h-4 w-full', className)}
      {...props}
    />
  )
}
