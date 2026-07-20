// ============================================================
//  店家後台共用資料 / 圖表基元 (純前端 demo)
//  以 demoStore(volcano「火山炸雞」)為主,資料由既有 seed 推導。
//  · 圖表色彩以 CSS 變數字串傳入,深色模式自動切換(rgb(var(--x)))。
//  · 訂單為 deterministic 生成,KPI / 圖表皆由同一份 ORDERS 推導,數字一致。
// ============================================================
import {
  Inbox,
  ChefHat,
  PackageCheck,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { storeById, productsByStore } from '@/data/stores'
import { reviewsByStore, storeRatingSummary } from '@/data/reviews'
import { currency } from '@/lib/format'

export const STORE_ID = 'volcano'
export const store = storeById(STORE_ID)
export const storeProducts = productsByStore(STORE_ID)

// ---- 圖表色彩(CSS 變數字串,SVG fill/stroke 可解析,深色模式自動變色)----
export const CHART = {
  primary: 'rgb(var(--primary))',
  primarySoft: 'rgb(var(--primary) / 0.16)',
  accent: 'rgb(var(--accent))',
  grid: 'rgb(var(--border))',
  axis: 'rgb(var(--muted-foreground))',
  neutral: 'rgb(var(--muted-foreground) / 0.32)',
  surface: 'rgb(var(--surface))',
}

// ---- 訂單狀態設定 ----
export const ORDER_STATUS = {
  new: { key: 'new', label: '新訂單', icon: Inbox, badge: 'info', accent: 'text-info' },
  preparing: { key: 'preparing', label: '備餐中', icon: ChefHat, badge: 'warning', accent: 'text-warning' },
  ready: { key: 'ready', label: '待取貨', icon: PackageCheck, badge: 'primary', accent: 'text-primary' },
  done: { key: 'done', label: '已完成', icon: CheckCircle2, badge: 'success', accent: 'text-success' },
  canceled: { key: 'canceled', label: '已取消', icon: XCircle, badge: 'danger', accent: 'text-danger' },
}
// 看板欄位順序(進行中訂單)
export const BOARD_COLUMNS = ['new', 'preparing', 'ready']
// 看板狀態流轉:接受 / 完成 的下一步
export const NEXT_STATUS = { new: 'preparing', preparing: 'ready', ready: 'done' }

// ---- deterministic 亂數(LCG),確保每次載入數列一致 ----
function makeRng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)]

const CUSTOMERS = [
  '林小姐', '陳先生', '黃同學', '王小姐', '張先生', '李同學',
  '吳小姐', '劉先生', '蔡同學', '許小姐', '鄭先生', '謝同學',
]

function fmtLocalDate(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// ---- 生成訂單(近 30 天,含今日進行中)----
function buildOrders() {
  const rng = makeRng(20260721)
  const now = new Date()
  const P = storeProducts
  const orders = []
  let seq = 1000

  for (let back = 29; back >= 0; back--) {
    const day = new Date(now)
    day.setDate(now.getDate() - back)
    const isToday = back === 0
    // 週末量較大
    const weekend = day.getDay() === 0 || day.getDay() === 6
    const dayCount = 4 + Math.floor(rng() * (weekend ? 6 : 4))

    for (let i = 0; i < dayCount; i++) {
      const itemCount = 1 + Math.floor(rng() * 2)
      const items = []
      for (let k = 0; k < itemCount; k++) {
        const p = pick(rng, P)
        const qty = 1 + Math.floor(rng() * 2)
        items.push({ id: p.id, name: p.name, qty, price: p.price, surprise: !!p.surprise })
      }
      const total = items.reduce((s, it) => s + it.price * it.qty, 0)
      const savedMeals = items.reduce((s, it) => s + it.qty, 0)
      const win = pick(rng, P).pickupWindow

      const hour = 18 + Math.floor(rng() * 4)
      const placedAt = new Date(day)
      placedAt.setHours(hour, Math.floor(rng() * 60), 0, 0)

      let status
      if (isToday) {
        // 今日:一部分進行中,一部分已完成
        const r = rng()
        status = r < 0.28 ? 'new' : r < 0.5 ? 'preparing' : r < 0.72 ? 'ready' : 'done'
      } else {
        status = rng() < 0.09 ? 'canceled' : 'done'
      }

      orders.push({
        id: `EB${fmtLocalDate(day).replace(/-/g, '').slice(2)}-${++seq}`,
        customer: pick(rng, CUSTOMERS),
        pickupCode: String(1000 + Math.floor(rng() * 9000)),
        items,
        total,
        savedMeals,
        status,
        placedAt: placedAt.toISOString(),
        pickupWindow: win,
      })
    }
  }
  // 新到舊
  orders.sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt))
  return orders
}

export const ORDERS = buildOrders()

const todayStr = fmtLocalDate(new Date())
const isSameDay = (iso) => fmtLocalDate(new Date(iso)) === todayStr

// 進行中訂單(看板用) — 今日 new/preparing/ready
export const ACTIVE_ORDERS = ORDERS.filter(
  (o) => isSameDay(o.placedAt) && BOARD_COLUMNS.includes(o.status),
)
// 歷史訂單 — 已完成 / 已取消
export const HISTORY_ORDERS = ORDERS.filter(
  (o) => o.status === 'done' || o.status === 'canceled',
)

// ---- KPI ----
const todayOrders = ORDERS.filter((o) => isSameDay(o.placedAt) && o.status !== 'canceled')
const todayRevenue = todayOrders.reduce((s, o) => s + o.total, 0)
const ratingSummary = storeRatingSummary(STORE_ID)

export const KPI = {
  todayOrders: todayOrders.length,
  todayRevenue,
  savedMealsTotal: store?.ecoSavedMeals ?? 0,
  savedMealsToday: todayOrders.reduce((s, o) => s + o.savedMeals, 0),
  avgRating: ratingSummary.average || store?.rating || 0,
  reviewCount: store?.reviewCount ?? ratingSummary.count,
  // 與昨日 / 上週相比的示意趨勢(%)
  ordersTrend: 12,
  revenueTrend: 8,
  savedTrend: 15,
  ratingTrend: 2,
}

// ---- 近 7 日訂單 / 營收 ----
export const SERIES_7D = (() => {
  const now = new Date()
  const rows = []
  for (let back = 6; back >= 0; back--) {
    const day = new Date(now)
    day.setDate(now.getDate() - back)
    const key = fmtLocalDate(day)
    const dayOrders = ORDERS.filter(
      (o) => fmtLocalDate(new Date(o.placedAt)) === key && o.status !== 'canceled',
    )
    rows.push({
      label: `${day.getMonth() + 1}/${day.getDate()}`,
      orders: dayOrders.length,
      revenue: dayOrders.reduce((s, o) => s + o.total, 0),
    })
  }
  return rows
})()

// ---- 熱銷商品(依售出份數)----
export const TOP_PRODUCTS = (() => {
  const map = new Map()
  ORDERS.forEach((o) => {
    if (o.status === 'canceled') return
    o.items.forEach((it) => {
      const cur = map.get(it.name) || { name: it.name, qty: 0, revenue: 0 }
      cur.qty += it.qty
      cur.revenue += it.price * it.qty
      map.set(it.name, cur)
    })
  })
  return [...map.values()].sort((a, b) => b.qty - a.qty)
})()

// ---- 剩食福袋 vs 一般餐點(依 surprise 標記)----
export const SURPLUS_SPLIT = (() => {
  let surplus = 0
  let normal = 0
  ORDERS.forEach((o) => {
    if (o.status === 'canceled') return
    o.items.forEach((it) => {
      if (it.surprise) surplus += it.qty
      else normal += it.qty
    })
  })
  return [
    { name: '驚喜福袋', value: surplus, fill: CHART.primary },
    { name: '一般餐點', value: normal, fill: CHART.neutral },
  ]
})()

// ---- 最新回饋摘要 ----
export const REVIEWS = reviewsByStore(STORE_ID)
export const RATING_SUMMARY = ratingSummary

// ---- 共用圖表 Tooltip ----
export function ChartTooltip({ active, payload, label, money, unit = '' }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-surface px-3 py-2 text-sm shadow-lift">
      {label != null && label !== '' && (
        <p className="mb-1 font-medium text-foreground">{label}</p>
      )}
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2 text-muted-foreground">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ background: p.color || p.payload?.fill || CHART.primary }}
            aria-hidden="true"
          />
          <span>{p.name}</span>
          <span className="ml-auto pl-3 font-semibold tabular text-foreground">
            {money ? currency(p.value) : p.value.toLocaleString('zh-TW')}
            {unit}
          </span>
        </p>
      ))}
    </div>
  )
}
