import { useState } from 'react'
import { Star } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * StarInput — 可點選星等輸入(評論表單用)
 * @param {number} value
 * @param {(v: number) => void} onChange
 * @param {number} [size]
 */
export default function StarInput({
  value = 0,
  onChange,
  size = 28,
  max = 5,
  className,
  ...props
}) {
  const [hover, setHover] = useState(0)
  const display = hover || value
  return (
    <div
      className={cn('inline-flex items-center gap-1', className)}
      role="radiogroup"
      aria-label="評分"
      onMouseLeave={() => setHover(0)}
      {...props}
    >
      {Array.from({ length: max }).map((_, i) => {
        const star = i + 1
        const filled = star <= display
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} 顆星`}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => setHover(star)}
            onFocus={() => setHover(star)}
            onBlur={() => setHover(0)}
            className="grid place-items-center h-11 w-11 rounded-full cursor-pointer transition-transform hover:scale-110 focus-visible:outline-none"
          >
            <Star
              size={size}
              className={cn(
                'transition-colors',
                filled ? 'text-accent fill-accent' : 'text-border fill-transparent',
              )}
              aria-hidden="true"
            />
          </button>
        )
      })}
    </div>
  )
}
