import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react'
import { ToastContext } from './ToastContext'

const STORAGE_KEY = 'ecobao_cart'

/**
 * 購物車。item 形狀:
 *   { productId, storeId, name, price, qty, image, pickupWindow }
 * API:add / remove / updateQty / clear / setCoupon
 * 衍生:count / subtotal / discount / total
 * 持久化至 localStorage('ecobao_cart')。
 */
export const CartContext = createContext(null)

/** 優惠券表(純前端 demo)。percent 為折扣比例;fixed 為固定折抵金額。 */
export const COUPONS = {
  ECO10: { code: 'ECO10', type: 'percent', value: 0.1, minSubtotal: 0, label: '全單 9 折' },
  SAVE20: {
    code: 'SAVE20',
    type: 'percent',
    value: 0.2,
    minSubtotal: 200,
    maxDiscount: 80,
    label: '滿 200 打 8 折(最高折 80)',
  },
  ECO50: {
    code: 'ECO50',
    type: 'fixed',
    value: 50,
    minSubtotal: 150,
    label: '滿 150 折 50',
  },
}

function loadInitial() {
  if (typeof window === 'undefined') return { items: [], coupon: null }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { items: [], coupon: null }
    const parsed = JSON.parse(raw)
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      coupon: typeof parsed.coupon === 'string' ? parsed.coupon : null,
    }
  } catch {
    return { items: [], coupon: null }
  }
}

/** 依 coupon code 與 subtotal 計算折抵金額(整數,不超過 subtotal)。 */
export function computeDiscount(couponCode, subtotal) {
  if (!couponCode) return 0
  const c = COUPONS[couponCode]
  if (!c) return 0
  if (subtotal < (c.minSubtotal ?? 0)) return 0
  let d = c.type === 'percent' ? subtotal * c.value : c.value
  if (c.maxDiscount != null) d = Math.min(d, c.maxDiscount)
  return Math.min(Math.round(d), subtotal)
}

export function CartProvider({ children }) {
  const initial = loadInitial()
  const [items, setItems] = useState(initial.items)
  const [coupon, setCouponState] = useState(initial.coupon)

  // 可容忍 ToastProvider 未就緒:直接讀 context,缺席時為 no-op
  const toastCtx = useContext(ToastContext)

  // 持久化
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, coupon }))
    } catch {
      /* 忽略寫入失敗 */
    }
  }, [items, coupon])

  const add = useCallback(
    (product, qty = 1) => {
      if (!product || qty <= 0) return
      setItems((prev) => {
        const existing = prev.find((it) => it.productId === product.id)
        if (existing) {
          return prev.map((it) =>
            it.productId === product.id ? { ...it, qty: it.qty + qty } : it,
          )
        }
        return [
          ...prev,
          {
            productId: product.id,
            storeId: product.storeId,
            name: product.name,
            price: product.price,
            qty,
            image: product.image,
            pickupWindow: product.pickupWindow,
          },
        ]
      })
      // 加入時跳 toast(optional — Toast 未就緒則略過)
      toastCtx?.toast?.success?.(`已加入購物車:${product.name}`)
    },
    [toastCtx],
  )

  const remove = useCallback((productId) => {
    setItems((prev) => prev.filter((it) => it.productId !== productId))
  }, [])

  const updateQty = useCallback((productId, qty) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((it) => it.productId !== productId)
        : prev.map((it) => (it.productId === productId ? { ...it, qty } : it)),
    )
  }, [])

  const clear = useCallback(() => {
    setItems([])
    setCouponState(null)
  }, [])

  const setCoupon = useCallback((code) => {
    setCouponState(code ? String(code).trim().toUpperCase() : null)
  }, [])

  const count = useMemo(() => items.reduce((s, it) => s + it.qty, 0), [items])
  const subtotal = useMemo(
    () => items.reduce((s, it) => s + (Number(it.price) || 0) * it.qty, 0),
    [items],
  )
  const discount = useMemo(() => computeDiscount(coupon, subtotal), [coupon, subtotal])
  const total = useMemo(() => Math.max(0, subtotal - discount), [subtotal, discount])

  const value = useMemo(
    () => ({
      items,
      coupon,
      couponInfo: coupon ? COUPONS[coupon] ?? null : null,
      count,
      subtotal,
      discount,
      total,
      add,
      remove,
      updateQty,
      clear,
      setCoupon,
    }),
    [items, coupon, count, subtotal, discount, total, add, remove, updateQty, clear, setCoupon],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

/**
 * 取得購物車 API:
 * { items, coupon, couponInfo, count, subtotal, discount, total,
 *   add, remove, updateQty, clear, setCoupon }
 */
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart 必須在 <CartProvider> 內使用')
  return ctx
}
