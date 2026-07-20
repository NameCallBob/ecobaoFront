import { Clock } from 'lucide-react'
import { cn } from '@/lib/cn'
import { timeLeft } from '@/lib/format'

/**
 * 將 "HH:MM" 取貨結束時間今日化為 ISO deadline。
 * 若今天該時間已過,推到明天。
 */
function resolveDeadline(end, now = new Date()) {
  if (!end) return null
  const match = String(end).match(/(\d{1,2}):(\d{2})/)
  if (!match) return null
  const [, h, m] = match
  const d = new Date(now)
  d.setHours(Number(h), Number(m), 0, 0)
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1)
  return d
}

/**
 * PickupBadge — 取貨倒數徽章
 * @param {{start?: string, end: string}} pickupWindow  取貨時段(end 為 "HH:MM")
 * @param {number} [size]
 */
export default function PickupBadge({
  pickupWindow,
  size = 14,
  className,
  ...props
}) {
  const deadline = resolveDeadline(pickupWindow?.end)
  if (!deadline) return null
  const { text, urgent } = timeLeft(deadline.toISOString())

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        urgent ? 'text-danger bg-danger/10' : 'text-primary bg-primary/10',
        className,
      )}
      {...props}
    >
      <Clock size={size} aria-hidden="true" />
      <span className="tabular">{text}</span>
      {pickupWindow?.start && (
        <span className="text-muted-foreground tabular">
          · {pickupWindow.start}–{pickupWindow.end}
        </span>
      )}
    </span>
  )
}
