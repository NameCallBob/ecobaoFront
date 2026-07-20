import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Modal — 對話框
 * scrim 模糊、ESC 關閉、點遮罩關閉、鎖 body scroll、初始 focus、role=dialog。
 * 行動裝置由下滑入,桌機置中縮放。
 * @param {boolean} open
 * @param {() => void} onClose
 * @param {React.ReactNode} title
 * @param {React.ReactNode} children
 * @param {React.ReactNode} [footer]
 */
export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  className,
}) {
  const panelRef = useRef(null)
  const titleId = useId()

  // ESC 關閉
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // 鎖 body scroll
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // 初始 focus
  useEffect(() => {
    if (open && panelRef.current) {
      const focusable = panelRef.current.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      ;(focusable || panelRef.current).focus()
    }
  }, [open])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            className="absolute inset-0 bg-forest-deep/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? titleId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className={cn(
              'relative z-10 w-full sm:max-w-lg max-h-[90vh] flex flex-col',
              'bg-surface shadow-lift border border-border focus:outline-none',
              'rounded-t-3xl sm:rounded-2xl',
              className,
            )}
          >
            {(title || onClose) && (
              <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-3 border-b border-border">
                {title && (
                  <h2
                    id={titleId}
                    className="font-serif text-lg font-semibold text-foreground"
                  >
                    {title}
                  </h2>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="關閉對話框"
                  className="shrink-0 -mr-1 grid h-9 w-9 place-items-center rounded-full text-muted-foreground cursor-pointer transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            )}
            <div className="px-5 sm:px-6 py-4 overflow-y-auto">{children}</div>
            {footer && (
              <div className="px-5 sm:px-6 py-4 border-t border-border flex flex-wrap items-center justify-end gap-3">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
