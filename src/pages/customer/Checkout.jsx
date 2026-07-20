import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  User,
  Clock,
  Wallet,
  Store,
  ChevronLeft,
  ShieldCheck,
  Check,
} from 'lucide-react'
import { Button, Input, Textarea, Select } from '@/components/ui'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { placeOrder, applyCoupon } from '@/lib/api'
import { storeById } from '@/data/stores'
import { getStoredCoupon, clearStoredCoupon } from '@/lib/coupon'
import { currency } from '@/lib/format'
import { cn } from '@/lib/cn'

const PAYMENT_OPTIONS = [
  {
    value: 'onsite',
    label: '現場付款',
    desc: '取貨時於店家櫃檯付款(現金 / 行動支付)',
  },
  {
    value: 'cod',
    label: '貨到付款',
    desc: '收到餐點時再付款,方便又安心',
  },
]

const PHONE_RE = /^09\d{2}[-\s]?\d{3}[-\s]?\d{3}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateField(name, value) {
  const v = String(value ?? '').trim()
  switch (name) {
    case 'name':
      if (!v) return '請輸入取貨人姓名'
      if (v.length < 2) return '姓名至少 2 個字'
      return ''
    case 'phone':
      if (!v) return '請輸入聯絡電話'
      if (!PHONE_RE.test(v)) return '請輸入正確的手機號碼(例:0912-345-678)'
      return ''
    case 'email':
      if (!v) return '請輸入 Email'
      if (!EMAIL_RE.test(v)) return '請輸入正確的 Email 格式'
      return ''
    case 'pickupSlot':
      if (!v) return '請選擇取貨時段'
      return ''
    default:
      return ''
  }
}

export default function Checkout() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const { user } = useAuth()
  const { items, subtotal, clear } = useCart()

  // ---- 依購物車商品產生取貨時段選項 ----
  const pickupSlots = useMemo(() => {
    const seen = new Map()
    for (const it of items) {
      const w = it.pickupWindow
      if (!w?.end) continue
      const key = `${w.start || ''}-${w.end}`
      if (!seen.has(key)) {
        seen.set(key, w.start ? `${w.start}–${w.end}` : `${w.end} 前`)
      }
    }
    return [...seen.entries()].map(([value, label]) => ({ value, label }))
  }, [items])

  // ---- 店家清單(顯示於摘要 / 送單)----
  const storeNames = useMemo(() => {
    const set = new Set()
    for (const it of items) set.add(storeById(it.storeId)?.name || '環飽店家')
    return [...set]
  }, [items])

  // ---- 折抵(依暫存折價券代碼重新驗算)----
  const [discount, setDiscount] = useState(0)
  const [couponCode, setCouponCode] = useState(null)
  useEffect(() => {
    const code = getStoredCoupon()
    if (!code) return
    let active = true
    applyCoupon(code, subtotal).then((res) => {
      if (!active) return
      if (res.valid) {
        setDiscount(res.discount)
        setCouponCode(code)
      } else {
        setDiscount(0)
        setCouponCode(null)
      }
    })
    return () => {
      active = false
    }
  }, [subtotal])

  const total = Math.max(0, subtotal - discount)

  // ---- 表單狀態 ----
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    pickupSlot: '',
    note: '',
    payment: 'onsite',
  })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const fieldRefs = {
    name: useRef(null),
    phone: useRef(null),
    email: useRef(null),
    pickupSlot: useRef(null),
  }

  // 帶入登入者資料 + 預設唯一取貨時段
  useEffect(() => {
    setForm((f) => ({
      ...f,
      name: f.name || user?.name || '',
      phone: f.phone || user?.phone || '',
      email: f.email || user?.email || '',
      pickupSlot: f.pickupSlot || (pickupSlots.length === 1 ? pickupSlots[0].value : ''),
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, pickupSlots])

  // 購物車為空 → 導回購物車
  useEffect(() => {
    if (!items.length) navigate('/cart', { replace: true })
  }, [items.length, navigate])

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }))
    if (touched[name]) {
      setErrors((e) => ({ ...e, [name]: validateField(name, value) }))
    }
  }

  function handleBlur(name) {
    setTouched((t) => ({ ...t, [name]: true }))
    setErrors((e) => ({ ...e, [name]: validateField(name, form[name]) }))
  }

  function validateAll() {
    const next = {}
    for (const field of ['name', 'phone', 'email', 'pickupSlot']) {
      const msg = validateField(field, form[field])
      if (msg) next[field] = msg
    }
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const nextErrors = validateAll()
    setErrors(nextErrors)
    setTouched({ name: true, phone: true, email: true, pickupSlot: true })

    const firstError = ['name', 'phone', 'email', 'pickupSlot'].find(
      (f) => nextErrors[f],
    )
    if (firstError) {
      fieldRefs[firstError]?.current?.focus()
      return
    }

    setSubmitting(true)
    const slotLabel =
      pickupSlots.find((s) => s.value === form.pickupSlot)?.label || form.pickupSlot
    const payment = PAYMENT_OPTIONS.find((p) => p.value === form.payment)

    const pickup = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      timeSlot: slotLabel,
      note: form.note.trim(),
      payment: payment?.label || form.payment,
      paymentValue: form.payment,
      storeName: storeNames.join('、'),
      stores: storeNames,
      couponCode,
      discount,
      subtotal,
    }

    try {
      const order = await placeOrder({ items, total, pickup })
      clear()
      clearStoredCoupon()
      navigate('/order-success', { state: { order } })
    } catch {
      setSubmitting(false)
    }
  }

  if (!items.length) return null

  return (
    <div className="container-page py-8 lg:py-12">
      <Link
        to="/cart"
        className="mb-5 inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        返回購物車
      </Link>

      <h1 className="mb-6 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        結帳
      </h1>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* 表單 */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
                <User size={18} className="text-primary" aria-hidden="true" />
                取貨人資訊
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  ref={fieldRefs.name}
                  label="姓名"
                  required
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  error={errors.name}
                  placeholder="王小明"
                  autoComplete="name"
                />
                <Input
                  ref={fieldRefs.phone}
                  label="聯絡電話"
                  required
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  onBlur={() => handleBlur('phone')}
                  error={errors.phone}
                  placeholder="0912-345-678"
                  autoComplete="tel"
                />
                <Input
                  ref={fieldRefs.email}
                  label="Email"
                  required
                  type="email"
                  inputMode="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  error={errors.email}
                  placeholder="you@example.com"
                  autoComplete="email"
                  containerClassName="sm:col-span-2"
                />
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
                <Clock size={18} className="text-primary" aria-hidden="true" />
                取貨時段
              </h2>
              <Select
                ref={fieldRefs.pickupSlot}
                label="選擇取貨時段"
                required
                value={form.pickupSlot}
                onChange={(e) => setField('pickupSlot', e.target.value)}
                onBlur={() => handleBlur('pickupSlot')}
                error={errors.pickupSlot}
                placeholder="請選擇取貨時段"
                options={pickupSlots}
                helper={
                  storeNames.length > 1
                    ? '不同店家可能有各自的取貨時段,請於取貨時再次確認。'
                    : undefined
                }
              />
              <div className="mt-4">
                <Textarea
                  label="備註(選填)"
                  rows={3}
                  value={form.note}
                  onChange={(e) => setField('note', e.target.value)}
                  placeholder="例:請幫我多附一份餐具,謝謝!"
                />
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
                <Wallet size={18} className="text-primary" aria-hidden="true" />
                付款方式
              </h2>
              <fieldset>
                <legend className="sr-only">選擇付款方式</legend>
                <div className="space-y-3">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const active = form.payment === opt.value
                    return (
                      <label
                        key={opt.value}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors',
                          active
                            ? 'border-primary bg-primary/5 ring-1 ring-primary'
                            : 'border-border bg-surface hover:bg-muted',
                        )}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={opt.value}
                          checked={active}
                          onChange={(e) => setField('payment', e.target.value)}
                          className="mt-0.5 h-5 w-5 cursor-pointer accent-primary"
                        />
                        <span className="min-w-0">
                          <span className="block font-medium text-foreground">
                            {opt.label}
                          </span>
                          <span className="mt-0.5 block text-sm text-muted-foreground">
                            {opt.desc}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            </section>
          </div>

          {/* 訂單摘要 */}
          <aside>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:sticky lg:top-24 rounded-2xl border border-border bg-surface p-5 shadow-card"
            >
              <h2 className="font-serif text-lg font-semibold text-foreground">
                訂單摘要
              </h2>

              {storeNames.length > 0 && (
                <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Store size={15} className="text-primary" aria-hidden="true" />
                  <span className="truncate">{storeNames.join('、')}</span>
                </p>
              )}

              <ul className="mt-4 space-y-3 border-t border-border pt-4">
                {items.map((it) => (
                  <li key={it.productId} className="flex justify-between gap-3 text-sm">
                    <span className="min-w-0 text-foreground">
                      <span className="line-clamp-1">{it.name}</span>
                      <span className="tabular text-muted-foreground">
                        {currency(it.price)} × {it.qty}
                      </span>
                    </span>
                    <span className="tabular shrink-0 font-medium text-foreground">
                      {currency((Number(it.price) || 0) * it.qty)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">小計</dt>
                  <dd className="tabular font-medium text-foreground">
                    {currency(subtotal)}
                  </dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">
                      折抵{couponCode ? `(${couponCode})` : ''}
                    </dt>
                    <dd className="tabular font-medium text-success">
                      −{currency(discount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-3">
                  <dt className="text-base font-semibold text-foreground">總計</dt>
                  <dd className="tabular text-xl font-bold text-primary">
                    {currency(total)}
                  </dd>
                </div>
              </dl>

              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={submitting}
                leftIcon={submitting ? undefined : Check}
                className="mt-5"
              >
                {submitting ? '送出訂單中…' : '確認送出訂單'}
              </Button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
                <ShieldCheck size={13} aria-hidden="true" />
                送出後將產生取貨碼,請於時段內至店家取貨
              </p>
            </motion.div>
          </aside>
        </div>
      </form>
    </div>
  )
}
