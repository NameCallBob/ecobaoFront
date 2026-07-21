import { useMemo } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Store,
  Clock,
  Receipt,
  ScanLine,
  ListChecks,
  ShoppingBag,
  Sparkles,
} from 'lucide-react'
import { currency } from '@/lib/format'

/** framer-motion 打勾動畫 */
function SuccessCheck({ reduce }) {
  return (
    <motion.div
      initial={reduce ? false : { scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', damping: 12, stiffness: 200 }}
      className="relative mx-auto grid h-24 w-24 place-items-center rounded-full bg-primary/12"
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-primary/15"
        initial={reduce ? false : { scale: 0.8, opacity: 0.6 }}
        animate={reduce ? {} : { scale: 1.35, opacity: 0 }}
        transition={{ duration: 1.1, ease: 'easeOut', repeat: reduce ? 0 : Infinity }}
      />
      <svg
        viewBox="0 0 52 52"
        className="relative h-14 w-14"
        role="img"
        aria-label="訂購成功"
      >
        <motion.circle
          cx="26"
          cy="26"
          r="23"
          fill="none"
          stroke="rgb(var(--primary))"
          strokeWidth="3"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
        <motion.path
          d="M15 27 l7 7 l15 -16"
          fill="none"
          stroke="rgb(var(--primary))"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 0.35, ease: 'easeOut' }}
        />
      </svg>
    </motion.div>
  )
}

export default function OrderSuccess() {
  const reduce = useReducedMotion()
  const location = useLocation()
  const order = location.state?.order

  const savedMeals = useMemo(
    () => (order?.items || []).reduce((s, it) => s + (it.qty || 0), 0),
    [order],
  )

  // 無訂單資料(例如直接進入)→ 導回首頁
  if (!order) return <Navigate to="/" replace />

  const pickup = order.pickup || {}

  return (
    <div className="container-page py-10 lg:py-16">
      <div className="mx-auto max-w-xl">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <SuccessCheck reduce={reduce} />
          <h1 className="mt-6 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            訂購成功,謝謝你惜食!
          </h1>
          <p className="mt-2 text-muted-foreground">
            你剛拯救了{' '}
            <span className="tabular font-semibold text-primary">{savedMeals}</span> 份餘食,
            為地球減少約{' '}
            <span className="tabular font-semibold text-primary">
              {(savedMeals * 2.5).toFixed(1)}
            </span>{' '}
            公斤碳排。
          </p>
        </motion.div>

        {/* 取貨碼卡片 */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 overflow-hidden rounded-3xl border border-border bg-surface shadow-card"
        >
          <div className="border-b border-border bg-gradient-to-br from-primary/10 to-accent/10 px-6 py-7 text-center">
            <p className="flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground">
              <ScanLine size={16} className="text-primary" aria-hidden="true" />
              取貨碼 · 出示給店家核銷
            </p>
            <p className="tabular mt-3 font-serif text-5xl font-bold tracking-[0.2em] text-primary sm:text-6xl">
              {order.pickupCode}
            </p>
          </div>

          <dl className="divide-y divide-border px-6">
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <Receipt size={16} aria-hidden="true" />
                訂單編號
              </dt>
              <dd className="tabular font-medium text-foreground">{order.id}</dd>
            </div>
            {pickup.storeName && (
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Store size={16} aria-hidden="true" />
                  取貨店家
                </dt>
                <dd className="text-right font-medium text-foreground">
                  {pickup.storeName}
                </dd>
              </div>
            )}
            {pickup.timeSlot && (
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock size={16} aria-hidden="true" />
                  取貨時段
                </dt>
                <dd className="tabular text-right font-medium text-foreground">
                  {pickup.timeSlot}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-4 py-4">
              <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles size={16} aria-hidden="true" />
                訂單金額
              </dt>
              <dd className="tabular text-lg font-bold text-primary">
                {currency(order.total)}
              </dd>
            </div>
          </dl>
        </motion.div>

        {/* 動作 */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/orders"
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-medium text-primary-foreground shadow-soft transition-colors hover:bg-primary-dark sm:flex-1"
          >
            <ListChecks size={20} aria-hidden="true" />
            查看我的訂單
          </Link>
          <Link
            to="/menu"
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-surface px-6 text-base font-medium text-foreground transition-colors hover:bg-muted sm:flex-1"
          >
            <ShoppingBag size={20} aria-hidden="true" />
            繼續逛
          </Link>
        </div>
      </div>
    </div>
  )
}
