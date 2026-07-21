import { useMemo, useState } from 'react'
import {
  Search,
  Wallet,
  Receipt,
  ChevronLeft,
  ChevronRight,
  FileSearch,
} from 'lucide-react'
import { Card, Input, Select, Badge, EmptyState } from '@/components/ui'
import { currency } from '@/lib/format'
import { cn } from '@/lib/cn'
import { HISTORY_ORDERS, ORDER_STATUS } from './_shared'

const PAGE_SIZE = 10

const statusOptions = [
  { value: 'all', label: '全部狀態' },
  { value: 'done', label: '已完成' },
  { value: 'canceled', label: '已取消' },
]

const rangeOptions = [
  { value: 'all', label: '全部時間' },
  { value: '7', label: '近 7 天' },
  { value: '30', label: '近 30 天' },
]

function formatDateTime(iso) {
  const d = new Date(iso)
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function StoreOrderHistory() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [range, setRange] = useState('all')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const now = Date.now()
    const rangeDays = range === 'all' ? Infinity : Number(range)
    return HISTORY_ORDERS.filter((o) => {
      if (status !== 'all' && o.status !== status) return false
      if (rangeDays !== Infinity) {
        const days = (now - new Date(o.placedAt)) / 86400000
        if (days > rangeDays) return false
      }
      if (q) {
        const hay = `${o.id} ${o.customer} ${o.pickupCode} ${o.items.map((i) => i.name).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [search, status, range])

  // 篩選變動時回到第一頁
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const revenue = useMemo(
    () => filtered.filter((o) => o.status === 'done').reduce((s, o) => s + o.total, 0),
    [filtered],
  )
  const doneCount = filtered.filter((o) => o.status === 'done').length

  function resetPage(setter) {
    return (v) => {
      setter(v)
      setPage(1)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">歷史訂單</h1>
        <p className="mt-1 text-muted-foreground">查詢已完成與已取消的訂單紀錄。</p>
      </div>

      {/* 合計 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/12 text-primary">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm text-muted-foreground">營收合計</p>
            <p className="font-serif text-xl font-bold tabular text-foreground">{currency(revenue)}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-success/12 text-success">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm text-muted-foreground">已完成訂單</p>
            <p className="font-serif text-xl font-bold tabular text-foreground">{doneCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent/12 text-accent">
            <FileSearch className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm text-muted-foreground">符合筆數</p>
            <p className="font-serif text-xl font-bold tabular text-foreground">{filtered.length}</p>
          </div>
        </Card>
      </div>

      {/* 篩選 */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            placeholder="搜尋訂單編號、取貨碼、顧客或品項"
            aria-label="搜尋歷史訂單"
            value={search}
            onChange={(e) => resetPage(setSearch)(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="依狀態篩選"
          options={statusOptions}
          value={status}
          onChange={(e) => resetPage(setStatus)(e.target.value)}
          containerClassName="sm:w-40"
        />
        <Select
          aria-label="依日期篩選"
          options={rangeOptions}
          value={range}
          onChange={(e) => resetPage(setRange)(e.target.value)}
          containerClassName="sm:w-40"
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={FileSearch} title="找不到符合的訂單" description="試試調整搜尋或篩選條件。" />
        </Card>
      ) : (
        <>
          {/* 桌機表格 */}
          <Card className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">訂單編號</th>
                  <th className="px-3 py-3 font-medium">日期時間</th>
                  <th className="px-3 py-3 font-medium">顧客</th>
                  <th className="px-3 py-3 font-medium">品項</th>
                  <th className="px-3 py-3 font-medium">金額</th>
                  <th className="px-3 py-3 font-medium">狀態</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((o) => {
                  const cfg = ORDER_STATUS[o.status]
                  return (
                    <tr key={o.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-5 py-3 font-mono font-medium text-foreground">{o.id}</td>
                      <td className="px-3 py-3 tabular text-muted-foreground">{formatDateTime(o.placedAt)}</td>
                      <td className="px-3 py-3 text-muted-foreground">{o.customer}</td>
                      <td className="px-3 py-3">
                        <span className="line-clamp-1 max-w-[16rem] text-foreground">
                          {o.items.map((it) => `${it.name}×${it.qty}`).join('、')}
                        </span>
                      </td>
                      <td className="px-3 py-3 tabular font-semibold text-foreground">{currency(o.total)}</td>
                      <td className="px-3 py-3">
                        <Badge variant={cfg.badge}>{cfg.label}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>

          {/* 行動卡片 */}
          <div className="space-y-3 md:hidden">
            {pageItems.map((o) => {
              const cfg = ORDER_STATUS[o.status]
              return (
                <Card key={o.id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-medium text-foreground">{o.id}</span>
                    <Badge variant={cfg.badge}>{cfg.label}</Badge>
                  </div>
                  <p className="mt-1 tabular text-xs text-muted-foreground">{formatDateTime(o.placedAt)} · {o.customer}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-foreground">
                    {o.items.map((it) => `${it.name}×${it.qty}`).join('、')}
                  </p>
                  <p className="mt-2 text-right font-serif text-lg font-bold tabular text-foreground">{currency(o.total)}</p>
                </Card>
              )
            })}
          </div>

          {/* 分頁 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                第 <span className="tabular">{safePage}</span> / <span className="tabular">{totalPages}</span> 頁
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="上一頁"
                  className={cn(
                    'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border transition-colors',
                    safePage <= 1 ? 'cursor-not-allowed opacity-40' : 'cursor-pointer hover:bg-muted',
                  )}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="下一頁"
                  className={cn(
                    'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border transition-colors',
                    safePage >= totalPages ? 'cursor-not-allowed opacity-40' : 'cursor-pointer hover:bg-muted',
                  )}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
