import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Store,
  Calendar,
  ScanLine,
  PackageOpen,
  ShoppingBag,
  Clock3,
  CheckCircle2,
} from 'lucide-react'
import { Badge, EmptyState, Skeleton, Tabs, TabList, Tab, TabPanel } from '@/components/ui'
import { getUserOrders } from '@/lib/api'
import { seedOrders } from '@/data/orders'
import { storeById } from '@/data/stores'
import { currency, formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'

const PENDING = '待取貨'
const DONE = '已完成'

/** 將 api 訂單 / seed 訂單正規化為統一顯示形狀 */
function normalize(order) {
  const storeName =
    order.storeName ||
    order.pickup?.storeName ||
    storeById(order.items?.[0]?.storeId)?.name ||
    '環飽店家'
  return {
    id: order.id,
    date: order.date || order.createdAt || null,
    storeName,
    items: order.items || [],
    total: order.total || 0,
    status: order.status || PENDING,
    pickupCode: order.pickupCode || '----',
    timeSlot: order.pickup?.timeSlot || null,
  }
}

function OrderCard({ order, reduce }) {
  const pending = order.status === PENDING
  const summary = order.items
    .map((it) => (it.qty > 1 ? `${it.name} ×${it.qty}` : it.name))
    .join('、')

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-border bg-surface p-5 shadow-soft"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Store size={17} className="shrink-0 text-primary" aria-hidden="true" />
            <h3 className="truncate font-serif text-lg font-semibold text-foreground">
              {order.storeName}
            </h3>
          </div>
          <p className="tabular mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>{order.id}</span>
            {order.date && (
              <span className="inline-flex items-center gap-1">
                <Calendar size={13} aria-hidden="true" />
                {formatDate(order.date)}
              </span>
            )}
          </p>
        </div>
        <Badge variant={pending ? 'warning' : 'success'} size="md">
          {pending ? (
            <Clock3 size={13} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={13} aria-hidden="true" />
          )}
          {order.status}
        </Badge>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-foreground">{summary}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-3 py-1.5',
            pending ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
          )}
        >
          <ScanLine size={16} aria-hidden="true" />
          <span className="text-xs font-medium">取貨碼</span>
          <span className="tabular text-base font-bold tracking-widest">
            {order.pickupCode}
          </span>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">金額</p>
          <p className="tabular text-lg font-bold text-foreground">
            {currency(order.total)}
          </p>
        </div>
      </div>
    </motion.article>
  )
}

export default function UserOrders() {
  const reduce = useReducedMotion()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('pending')

  useEffect(() => {
    let active = true
    getUserOrders().then((local) => {
      if (!active) return
      // 合併:本機新訂單 + demo 歷史訂單(以 id 去重,本機優先)
      const map = new Map()
      for (const o of [...(local || []), ...seedOrders]) {
        if (!map.has(o.id)) map.set(o.id, normalize(o))
      }
      const list = [...map.values()].sort(
        (a, b) => new Date(b.date || 0) - new Date(a.date || 0),
      )
      setOrders(list)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const pending = useMemo(
    () => orders.filter((o) => o.status === PENDING),
    [orders],
  )
  const done = useMemo(() => orders.filter((o) => o.status === DONE), [orders])

  return (
    <div className="container-page py-8 lg:py-12">
      <h1 className="mb-6 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        我的訂單
      </h1>

      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <Tabs value={tab} onChange={setTab}>
          <TabList ariaLabel="訂單狀態" className="mb-6">
            <Tab value="pending">
              進行中
              {pending.length > 0 && (
                <span className="tabular ml-1.5 text-xs">({pending.length})</span>
              )}
            </Tab>
            <Tab value="done">
              已完成
              {done.length > 0 && (
                <span className="tabular ml-1.5 text-xs">({done.length})</span>
              )}
            </Tab>
          </TabList>

          <TabPanel value="pending">
            {pending.length ? (
              <div className="space-y-4">
                {pending.map((o) => (
                  <OrderCard key={o.id} order={o} reduce={reduce} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={PackageOpen}
                title="目前沒有待取貨的訂單"
                description="挑一份剩食好物,開始你的惜食行動吧!"
                action={
                  <Link
                    to="/menu"
                    className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground shadow-soft transition-colors hover:bg-primary-dark"
                  >
                    <ShoppingBag size={18} aria-hidden="true" />
                    去逛逛
                  </Link>
                }
              />
            )}
          </TabPanel>

          <TabPanel value="done">
            {done.length ? (
              <div className="space-y-4">
                {done.map((o) => (
                  <OrderCard key={o.id} order={o} reduce={reduce} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={CheckCircle2}
                title="還沒有已完成的訂單"
                description="完成取貨後,訂單會顯示在這裡,累積你的減碳足跡。"
              />
            )}
          </TabPanel>
        </Tabs>
      )}
    </div>
  )
}
