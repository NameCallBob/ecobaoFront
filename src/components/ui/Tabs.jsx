import { createContext, useContext, useId, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/cn'

const TabsContext = createContext(null)

/**
 * Tabs — 受控 / 非受控標籤頁
 * @param {string} [value]         受控值
 * @param {string} [defaultValue]  非受控初始值
 * @param {(v: string) => void} [onChange]
 */
export function Tabs({
  value: controlled,
  defaultValue,
  onChange,
  className,
  children,
}) {
  const [internal, setInternal] = useState(defaultValue)
  const value = controlled !== undefined ? controlled : internal
  const groupId = useId()

  const setValue = (v) => {
    if (controlled === undefined) setInternal(v)
    onChange?.(v)
  }

  return (
    <TabsContext.Provider value={{ value, setValue, groupId }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

export function TabList({ className, children, ariaLabel }) {
  const listRef = useRef(null)

  const onKeyDown = (e) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return
    const tabs = Array.from(
      listRef.current?.querySelectorAll('[role="tab"]:not([disabled])') || [],
    )
    const current = tabs.indexOf(document.activeElement)
    if (current === -1) return
    e.preventDefault()
    let next = current
    if (e.key === 'ArrowRight') next = (current + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1
    tabs[next]?.focus()
    tabs[next]?.click()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={cn('flex items-center gap-1 border-b border-border', className)}
    >
      {children}
    </div>
  )
}

export function Tab({ value: tabValue, disabled = false, className, children }) {
  const ctx = useContext(TabsContext)
  const active = ctx.value === tabValue
  return (
    <button
      type="button"
      role="tab"
      id={`${ctx.groupId}-tab-${tabValue}`}
      aria-selected={active}
      aria-controls={`${ctx.groupId}-panel-${tabValue}`}
      tabIndex={active ? 0 : -1}
      disabled={disabled}
      onClick={() => ctx.setValue(tabValue)}
      className={cn(
        'relative px-4 py-2.5 text-sm font-medium cursor-pointer transition-colors',
        'focus-visible:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
        active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
        className,
      )}
    >
      {children}
      {active && (
        <motion.span
          layoutId={`${ctx.groupId}-underline`}
          className="absolute left-2 right-2 -bottom-px h-0.5 rounded-full bg-primary"
          transition={{ type: 'spring', damping: 30, stiffness: 400 }}
        />
      )}
    </button>
  )
}

export function TabPanel({ value: panelValue, className, children }) {
  const ctx = useContext(TabsContext)
  if (ctx.value !== panelValue) return null
  return (
    <div
      role="tabpanel"
      id={`${ctx.groupId}-panel-${panelValue}`}
      aria-labelledby={`${ctx.groupId}-tab-${panelValue}`}
      tabIndex={0}
      className={cn('focus-visible:outline-none', className)}
    >
      {children}
    </div>
  )
}

export default Tabs
