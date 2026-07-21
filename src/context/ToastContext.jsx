import { createContext, useContext, useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Toast 通知系統。
 * useToast() → { toast: { success(msg), error(msg), info(msg) }, dismiss(id) }
 * - 每則 3.5s 自動消失
 * - aria-live="polite" 區域供螢幕報讀器播報
 * - 桌機右上、行動裝置底部堆疊,framer-motion 進出
 */
export const ToastContext = createContext(null)

const DURATION = 3500

const VARIANTS = {
  success: {
    Icon: CheckCircle2,
    ring: 'border-success/30',
    icon: 'text-success',
    label: '成功',
  },
  error: {
    Icon: XCircle,
    ring: 'border-danger/30',
    icon: 'text-danger',
    label: '錯誤',
  },
  info: {
    Icon: Info,
    ring: 'border-info/30',
    icon: 'text-info',
    label: '提示',
  },
}

let seq = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const push = useCallback(
    (type, message) => {
      if (!message) return
      const id = `toast-${++seq}`
      setToasts((prev) => [...prev, { id, type, message }])
      const timer = setTimeout(() => dismiss(id), DURATION)
      timers.current.set(id, timer)
      return id
    },
    [dismiss],
  )

  // 穩定的 toast API(以 useRef 保存,避免消費端因函式參照變動而重繪)
  const apiRef = useRef(null)
  if (!apiRef.current) {
    apiRef.current = {
      success: (msg) => push('success', msg),
      error: (msg) => push('error', msg),
      info: (msg) => push('info', msg),
    }
  }

  return (
    <ToastContext.Provider value={{ toast: apiRef.current, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className={cn(
          'pointer-events-none fixed z-[100] flex flex-col gap-3',
          // 行動裝置:底部置中堆疊;桌機(sm+):右上
          'inset-x-4 bottom-4 items-center',
          'sm:inset-x-auto sm:bottom-auto sm:right-6 sm:top-6 sm:items-end',
        )}
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const v = VARIANTS[t.type] ?? VARIANTS.info
            const { Icon } = v
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                role="status"
                className={cn(
                  'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border bg-surface px-4 py-3 shadow-lift',
                  v.ring,
                )}
              >
                <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', v.icon)} aria-hidden="true" />
                <p className="min-w-0 flex-1 break-words text-sm text-foreground">
                  <span className="sr-only">{v.label}:</span>
                  {t.message}
                </p>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="關閉通知"
                  className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:text-foreground"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

/** 取得 { toast: { success, error, info }, dismiss } */
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast 必須在 <ToastProvider> 內使用')
  return ctx
}
