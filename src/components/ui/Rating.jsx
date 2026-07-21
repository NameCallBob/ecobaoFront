import { Star } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ratingText } from '@/lib/format'

/**
 * Rating — 星等顯示(唯讀)
 * 半星省略,四捨五入到整數;滿星 text-accent 填色。
 * @param {number} value  0-5
 * @param {number} [count]  評價數(顯示於星等後)
 * @param {number} [size]   星星尺寸 px
 */
export default function Rating({
  value = 0,
  count,
  size = 16,
  showText = true,
  className,
  ...props
}) {
  const rounded = Math.round(value)
  return (
    <span
      className={cn('inline-flex items-center gap-1', className)}
      aria-label={`評分 ${value.toFixed(1)} 分,滿分 5 分`}
      {...props}
    >
      <span className="inline-flex" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={size}
            className={cn(
              i < rounded ? 'text-accent fill-accent' : 'text-border fill-transparent',
            )}
          />
        ))}
      </span>
      {showText && (
        <span className="text-sm text-muted-foreground tabular">
          {ratingText(value, count)}
        </span>
      )}
    </span>
  )
}
