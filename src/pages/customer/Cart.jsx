import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  Store,
  Ticket,
  Info,
  ArrowRight,
  Tag,
  X,
} from 'lucide-react'
import { Button, Badge, EmptyState, SmartImage, PickupBadge } from '@/components/ui'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/context/ToastContext'
import { applyCoupon } from '@/lib/api'
import { storeById } from '@/data/stores'
import { currency } from '@/lib/format'
import { cn } from '@/lib/cn'
import {
  getStoredCoupon,
  setStoredCoupon,
  clearStoredCoupon,
} from '@/lib/coupon'

/** 數量加減 stepper */
function QtyStepper({ qty, onDec, onInc, label }) {
  return (
    <div className="inline-flex items-center rounded-xl border border-border bg-surface">
      <button
        type="button"
        onClick={onDec}
        aria-label={`減少 ${label} 數量`}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-l-xl text-foreground transition-colors hover:bg-muted focus-visible:bg-muted disabled:opacity-40"
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <span
        className="tabular w-10 text-center text-sm font-semibold"
        aria-live="polite"
      >
        {qty}
      </span>
      <button
        type="button"
        onClick={onInc}
        aria-label={`增加 ${label} 數量`}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-r-xl text-foreground transition-colors hover:bg-muted focus-visible:bg-muted"
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

export default function Cart() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const { toast } = useToast()
  const { items, subtotal, updateQty, remove, count } = useCart()

  // ---- 折價券(以 api.applyCoupon 驗算,代碼暫存於 localStorage)----
  const [couponInput, setCouponInput] = useState(() => getStoredCoupon() || '')
  const [applied, setApplied] = useState(() => {
    const code = getStoredCoupon()
    return code ? { code } : null
  })
  const [discount, setDiscount] = useState(0)
  const [couponMsg, setCouponMsg] = useState(null) // { type, text }
  const [couponBusy, setCouponBusy] = useState(false)

  // 依當下小計重新驗算折抵(套用代碼或小計變動時)
  useEffect(() => {
    if (!applied?.code) {
      setDiscount(0)
      return
    }
    let active = true
    applyCoupon(applied.code, subtotal).then((res) => {
      if (!active) return
      if (res.valid) {
        setDiscount(res.discount)
        if (res.coupon?.label && applied.label !== res.coupon.label) {
          setApplied((a) => (a ? { ...a, label: res.coupon.label } : a))
        }
      } else {
        // 小計低於門檻等 → 失效
        setApplied(null)
        setDiscount(0)
        clearStoredCoupon()
        setCouponMsg({ type: 'error', text: res.message })
      }
    })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, applied?.code])

  const total = Math.max(0, subtotal - discount)

  async function handleApplyCoupon(e) {
    e?.preventDefault()
    const code = couponInput.trim()
    if (!code) {
      setCouponMsg({ type: 'error', text: '請輸入折價券代碼' })
      return
    }
    setCouponBusy(true)
    const res = await applyCoupon(code, subtotal)
    setCouponBusy(false)
    if (res.valid) {
      setApplied({ code: code.toUpperCase(), label: res.coupon?.label })
      setDiscount(res.discount)
      setStoredCoupon(code)
      setCouponMsg({ type: 'success', text: res.message })
      toast.success(res.message)
    } else {
      setApplied(null)
      setDiscount(0)
      clearStoredCoupon()
      setCouponMsg({ type: 'error', text: res.message })
    }
  }

  function removeCoupon() {
    setApplied(null)
    setDiscount(0)
    setCouponInput('')
    clearStoredCoupon()
    setCouponMsg(null)
  }

  // ---- 依店家分組 ----
  const groups = useMemo(() => {
    const map = new Map()
    for (const it of items) {
      const key = it.storeId || 'unknown'
      if (!map.has(key)) {
        map.set(key, {
          storeId: key,
          storeName: storeById(key)?.name || '環飽店家',
          items: [],
        })
      }
      map.get(key).items.push(it)
    }
    return [...map.values()]
  }, [items])

  const multiStore = groups.length > 1

  function handleCheckout() {
    if (!items.length) return
    navigate('/checkout')
  }

  // ---- 空車 ----
  if (!items.length) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={ShoppingBag}
          title="購物車是空的"
          description="還沒挑選任何餘食福袋?一起用行動珍惜每一份美味,順手為地球減碳。"
          action={
            <Button leftIcon={ShoppingBag} onClick={() => navigate('/menu')}>
              去逛逛剩食好物
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            購物車
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            共 <span className="tabular font-medium text-foreground">{count}</span> 件餘食好物
          </p>
        </div>
        <Link
          to="/menu"
          className="hidden shrink-0 cursor-pointer text-sm font-medium text-primary hover:text-primary-dark sm:inline-flex sm:items-center sm:gap-1"
        >
          繼續逛 <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {/* 同店取貨提醒 */}
      {multiStore && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-info/30 bg-info/10 px-4 py-3 text-sm text-foreground">
          <Info size={18} className="mt-0.5 shrink-0 text-info" aria-hidden="true" />
          <p>
            您的購物車包含 <span className="font-semibold">{groups.length}</span> 間店家的餐點。
            剩食為<span className="font-medium">同店各自取貨</span>,請留意每間店的取貨時段,分別前往取貨。
          </p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* 商品列表 */}
        <div className="space-y-8">
          {groups.map((group) => (
            <section key={group.storeId}>
              <div className="mb-3 flex items-center gap-2">
                <Store size={18} className="text-primary" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold text-foreground">
                  {group.storeName}
                </h2>
                <Badge variant="neutral" size="sm">
                  {group.items.length} 項
                </Badge>
              </div>

              <ul className="space-y-3">
                {group.items.map((it) => {
                  const lineTotal = (Number(it.price) || 0) * it.qty
                  return (
                    <li
                      key={it.productId}
                      className="flex gap-4 rounded-2xl border border-border bg-surface p-3 shadow-soft sm:p-4"
                    >
                      <Link
                        to={`/store/${it.storeId || group.storeId}`}
                        className="shrink-0 cursor-pointer overflow-hidden rounded-xl"
                        aria-label={`查看 ${it.name}`}
                      >
                        <SmartImage
                          src={it.image}
                          alt={it.name}
                          ratio="1/1"
                          className="w-20 rounded-xl sm:w-24"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <Link
                              to={`/store/${it.storeId || group.storeId}`}
                              className="cursor-pointer font-medium text-foreground hover:text-primary"
                            >
                              <span className="line-clamp-2">{it.name}</span>
                            </Link>
                            <p className="tabular mt-0.5 text-sm text-muted-foreground">
                              {currency(it.price)} / 份
                            </p>
                            {it.pickupWindow && (
                              <div className="mt-2">
                                <PickupBadge pickupWindow={it.pickupWindow} />
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => remove(it.productId)}
                            aria-label={`移除 ${it.name}`}
                            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger focus-visible:text-danger"
                          >
                            <Trash2 size={18} aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                          <QtyStepper
                            qty={it.qty}
                            label={it.name}
                            onDec={() => updateQty(it.productId, it.qty - 1)}
                            onInc={() => updateQty(it.productId, it.qty + 1)}
                          />
                          <span className="tabular text-base font-semibold text-foreground">
                            {currency(lineTotal)}
                          </span>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>

        {/* 結帳摘要(桌機:右側 sticky) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <SummaryCard
              subtotal={subtotal}
              discount={discount}
              total={total}
              applied={applied}
              couponInput={couponInput}
              setCouponInput={setCouponInput}
              onApply={handleApplyCoupon}
              onRemoveCoupon={removeCoupon}
              couponMsg={couponMsg}
              couponBusy={couponBusy}
              onCheckout={handleCheckout}
              reduce={reduce}
            />
          </div>
        </aside>
      </div>

      {/* 摘要(行動裝置:內嵌 + 置底 sticky bar)*/}
      <div className="mt-8 lg:hidden">
        <SummaryCard
          subtotal={subtotal}
          discount={discount}
          total={total}
          applied={applied}
          couponInput={couponInput}
          setCouponInput={setCouponInput}
          onApply={handleApplyCoupon}
          onRemoveCoupon={removeCoupon}
          couponMsg={couponMsg}
          couponBusy={couponBusy}
          onCheckout={handleCheckout}
          reduce={reduce}
          hideCheckoutButton
        />
      </div>

      {/* 行動裝置置底結帳列 */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-4 py-3 shadow-lift backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-container items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">總計</p>
            <p className="tabular text-lg font-bold text-foreground">{currency(total)}</p>
          </div>
          <Button size="lg" leftIcon={ArrowRight} onClick={handleCheckout}>
            前往結帳
          </Button>
        </div>
      </div>
      {/* 佔位:避免置底列遮住內容 */}
      <div className="h-20 lg:hidden" aria-hidden="true" />
    </div>
  )
}

/** 結帳摘要卡片(桌機 / 行動裝置共用) */
function SummaryCard({
  subtotal,
  discount,
  total,
  applied,
  couponInput,
  setCouponInput,
  onApply,
  onRemoveCoupon,
  couponMsg,
  couponBusy,
  onCheckout,
  reduce,
  hideCheckoutButton = false,
}) {
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-border bg-surface p-5 shadow-card"
    >
      <h2 className="font-serif text-lg font-semibold text-foreground">結帳摘要</h2>

      {/* 折價券 */}
      <form onSubmit={onApply} className="mt-4">
        <label
          htmlFor="coupon-code"
          className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground"
        >
          <Ticket size={16} className="text-accent" aria-hidden="true" />
          折價券
        </label>
        {applied ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3 py-2.5">
            <span className="flex min-w-0 items-center gap-2 text-sm">
              <Tag size={15} className="shrink-0 text-primary" aria-hidden="true" />
              <span className="truncate font-medium text-foreground">
                {applied.code}
              </span>
              {applied.label && (
                <span className="truncate text-muted-foreground">· {applied.label}</span>
              )}
            </span>
            <button
              type="button"
              onClick={onRemoveCoupon}
              aria-label="移除折價券"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              id="coupon-code"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="輸入代碼(如 ECO10)"
              autoComplete="off"
              className={cn(
                'h-11 w-full flex-1 rounded-xl border border-border bg-surface px-3.5 text-sm uppercase text-foreground placeholder:normal-case placeholder:text-muted-foreground',
                'transition-colors focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring',
              )}
            />
            <Button
              type="submit"
              variant="secondary"
              loading={couponBusy}
              className="shrink-0"
            >
              套用
            </Button>
          </div>
        )}
        {couponMsg && (
          <p
            className={cn(
              'mt-1.5 text-sm',
              couponMsg.type === 'success' ? 'text-success' : 'text-danger',
            )}
          >
            {couponMsg.text}
          </p>
        )}
      </form>

      {/* 金額明細 */}
      <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground">小計</dt>
          <dd className="tabular font-medium text-foreground">{currency(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">折抵</dt>
            <dd className="tabular font-medium text-success">−{currency(discount)}</dd>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-border pt-3">
          <dt className="text-base font-semibold text-foreground">總計</dt>
          <dd className="tabular text-xl font-bold text-primary">{currency(total)}</dd>
        </div>
      </dl>

      {!hideCheckoutButton && (
        <Button
          fullWidth
          size="lg"
          leftIcon={ArrowRight}
          onClick={onCheckout}
          className="mt-5"
        >
          前往結帳
        </Button>
      )}

      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <Info size={13} aria-hidden="true" />
        每購買一份餘食,約可為地球減少 2.5 公斤碳排
      </p>
    </motion.div>
  )
}
