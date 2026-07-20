import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  X,
  ChevronRight,
  KeyRound,
  Clock,
  Inbox,
} from 'lucide-react'
import { Card, Button, Badge, Modal, EmptyState } from '@/components/ui'
import { currency } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useToast } from '@/context/ToastContext'
import {
  ACTIVE_ORDERS,
  ORDER_STATUS,
  BOARD_COLUMNS,
  NEXT_STATUS,
} from './_shared'

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false })
}

function OrderCard({ order, onAdvance, onCancel }) {
  const cfg = ORDER_STATUS[order.status]
  const nextKey = NEXT_STATUS[order.status]
  const nextCfg = nextKey ? ORDER_STATUS[nextKey] : null
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
    >
      <Card className="p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-sm font-semibold text-foreground">{order.id}</span>
          <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular">{formatTime(order.placedAt)}</span>
          </span>
        </div>

        <div className="mt-2 flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2 py-1 font-medium tabular text-foreground">
            <KeyRound className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            取貨碼 {order.pickupCode}
          </span>
          <span className="text-muted-foreground">{order.customer}</span>
        </div>

        <ul className="mt-3 space-y-1 border-y border-border py-3 text-sm">
          {order.items.map((it, i) => (
            <li key={i} className="flex items-center justify-between gap-2">
              <span className="text-foreground">
                {it.name} <span className="tabular text-muted-foreground">×{it.qty}</span>
              </span>
              <span className="tabular text-muted-foreground">{currency(it.price * it.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            取貨 <span className="tabular">{order.pickupWindow?.start}–{order.pickupWindow?.end}</span>
          </span>
          <span className="font-serif text-lg font-bold tabular text-foreground">{currency(order.total)}</span>
        </div>

        <div className="mt-3 flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={X}
            className="text-danger hover:bg-danger/10"
            onClick={() => onCancel(order)}
          >
            取消
          </Button>
          {nextCfg && (
            <Button
              size="sm"
              fullWidth
              leftIcon={order.status === 'ready' ? Check : ChevronRight}
              onClick={() => onAdvance(order)}
            >
              {order.status === 'new' ? '接受訂單' : order.status === 'preparing' ? '備餐完成' : '完成取貨'}
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  )
}

export default function StoreOrders() {
  const { toast } = useToast()
  const [orders, setOrders] = useState(ACTIVE_ORDERS)
  const [cancelTarget, setCancelTarget] = useState(null)

  const columns = useMemo(() => {
    const map = Object.fromEntries(BOARD_COLUMNS.map((k) => [k, []]))
    orders.forEach((o) => {
      if (map[o.status]) map[o.status].push(o)
    })
    return map
  }, [orders])

  function advance(order) {
    const nextKey = NEXT_STATUS[order.status]
    if (!nextKey) return
    if (nextKey === 'done') {
      // 完成取貨 → 移出看板
      setOrders((prev) => prev.filter((o) => o.id !== order.id))
      toast.success(`訂單 ${order.id} 已完成取貨`)
      return
    }
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextKey } : o)))
    toast.info(`訂單 ${order.id} → ${ORDER_STATUS[nextKey].label}`)
  }

  function confirmCancel() {
    setOrders((prev) => prev.filter((o) => o.id !== cancelTarget.id))
    toast.success(`已取消訂單 ${cancelTarget.id}`)
    setCancelTarget(null)
  }

  const totalActive = orders.length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">訂單看板</h1>
          <p className="mt-1 text-muted-foreground">即時處理今日訂單,從接單到完成取貨。</p>
        </div>
        <Badge variant="primary" size="md">進行中 {totalActive} 筆</Badge>
      </div>

      {totalActive === 0 ? (
        <Card>
          <EmptyState
            icon={Inbox}
            title="目前沒有進行中的訂單"
            description="新訂單成立後將出現在「新訂單」欄位。"
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {BOARD_COLUMNS.map((key) => {
            const cfg = ORDER_STATUS[key]
            const Icon = cfg.icon
            const list = columns[key]
            return (
              <section key={key} className="flex flex-col rounded-2xl bg-muted/40 p-3">
                <header className="mb-3 flex items-center gap-2 px-1">
                  <Icon className={cn('h-4 w-4', cfg.accent)} aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-foreground">{cfg.label}</h2>
                  <span className="ml-auto rounded-full bg-surface px-2 py-0.5 text-xs font-medium tabular text-muted-foreground">
                    {list.length}
                  </span>
                </header>
                <div className="flex-1 space-y-3">
                  <AnimatePresence mode="popLayout">
                    {list.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                        暫無訂單
                      </p>
                    ) : (
                      list.map((order) => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          onAdvance={advance}
                          onCancel={setCancelTarget}
                        />
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </section>
            )
          })}
        </div>
      )}

      <Modal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="取消訂單"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelTarget(null)}>返回</Button>
            <Button variant="danger" leftIcon={X} onClick={confirmCancel}>確認取消</Button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          確定要取消訂單「<span className="font-mono font-medium text-foreground">{cancelTarget?.id}</span>」嗎?
          取消後顧客將收到通知,此動作無法復原。
        </p>
      </Modal>
    </div>
  )
}
