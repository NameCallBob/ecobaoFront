import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  PackageOpen,
  Sparkles,
  AlertTriangle,
} from 'lucide-react'
import {
  Card,
  Button,
  Input,
  Select,
  Badge,
  Modal,
  EmptyState,
  SmartImage,
} from '@/components/ui'
import { currency, discountLabel } from '@/lib/format'
import { cn } from '@/lib/cn'
import { categoryLabel, categories } from '@/data/categories'
import { useToast } from '@/context/ToastContext'
import { storeProducts } from './_shared'

const catOptions = [
  { value: 'all', label: '全部分類' },
  ...categories.map((c) => ({ value: c.id, label: c.ft })),
]

/** 無障礙上下架切換 */
function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none',
        checked ? 'bg-primary' : 'bg-muted-foreground/30',
      )}
    >
      <span
        className={cn(
          'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0.5',
        )}
      />
    </button>
  )
}

function StockBar({ left, total }) {
  const pct = total ? Math.round((left / total) * 100) : 0
  const low = left <= 3
  return (
    <div className="min-w-[7rem]">
      <div className="flex items-center justify-between text-xs">
        <span className={cn('tabular font-medium', low ? 'text-danger' : 'text-foreground')}>
          {left}
        </span>
        <span className="tabular text-muted-foreground">/ {total}</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn('h-full rounded-full', low ? 'bg-danger' : 'bg-primary')}
          style={{ width: `${Math.max(pct, 4)}%` }}
        />
      </div>
    </div>
  )
}

export default function StoreProducts() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [items, setItems] = useState(() =>
    storeProducts.map((p) => ({ ...p, active: (p.stockLeft ?? 0) > 0 })),
  )
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('all')
  const [toDelete, setToDelete] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((p) => {
      const okCat = cat === 'all' || p.category === cat
      const okSearch = !q || p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
      return okCat && okSearch
    })
  }, [items, search, cat])

  function toggleActive(id) {
    setItems((prev) => prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p)))
    const p = items.find((x) => x.id === id)
    toast.info(`「${p?.name}」已${p?.active ? '下架' : '上架'}`)
  }

  function confirmDelete() {
    setItems((prev) => prev.filter((p) => p.id !== toDelete.id))
    toast.success(`已刪除「${toDelete.name}」`)
    setToDelete(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">商品管理</h1>
          <p className="mt-1 text-muted-foreground">管理剩食福袋與即期優惠商品的上架與庫存。</p>
        </div>
        <Button leftIcon={Plus} onClick={() => navigate('/store-admin/products/new')}>
          新增商品
        </Button>
      </div>

      {/* 搜尋 / 篩選 */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            placeholder="搜尋商品名稱或描述"
            aria-label="搜尋商品"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="依分類篩選"
          options={catOptions}
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          containerClassName="sm:w-48"
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={PackageOpen}
            title={items.length === 0 ? '尚未建立商品' : '找不到符合的商品'}
            description={
              items.length === 0
                ? '新增第一項剩食商品,開始把餘量變成收益。'
                : '試試調整搜尋關鍵字或分類篩選。'
            }
            action={
              items.length === 0 ? (
                <Button leftIcon={Plus} onClick={() => navigate('/store-admin/products/new')}>
                  新增商品
                </Button>
              ) : null
            }
          />
        </Card>
      ) : (
        <>
          {/* 桌機表格 */}
          <Card className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">商品</th>
                  <th className="px-3 py-3 font-medium">分類</th>
                  <th className="px-3 py-3 font-medium">原價</th>
                  <th className="px-3 py-3 font-medium">優惠價</th>
                  <th className="px-3 py-3 font-medium">庫存</th>
                  <th className="px-3 py-3 font-medium">上架</th>
                  <th className="px-3 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <SmartImage src={p.image} alt={p.name} ratio="1/1" className="h-12 w-12 shrink-0 rounded-xl" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-foreground">{p.name}</span>
                            {p.surprise && (
                              <Badge variant="accent" size="sm">
                                <Sparkles className="h-3 w-3" /> 福袋
                              </Badge>
                            )}
                          </div>
                          <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant="neutral">{categoryLabel(p.category)}</Badge>
                    </td>
                    <td className="px-3 py-3 tabular text-muted-foreground line-through">{currency(p.originalPrice)}</td>
                    <td className="px-3 py-3">
                      <span className="tabular font-semibold text-foreground">{currency(p.price)}</span>
                      {discountLabel(p.originalPrice, p.price) && (
                        <span className="ml-1.5 text-xs font-medium text-accent">{discountLabel(p.originalPrice, p.price)}</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <StockBar left={p.stockLeft} total={p.totalStock} />
                    </td>
                    <td className="px-3 py-3">
                      <Toggle checked={p.active} onChange={() => toggleActive(p.id)} label={`切換「${p.name}」上下架`} />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/store-admin/products/${p.id}`}
                          aria-label={`編輯 ${p.name}`}
                          className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(p)}
                          aria-label={`刪除 ${p.name}`}
                          className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* 行動卡片 */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
            {filtered.map((p) => (
              <Card key={p.id} className="p-4">
                <div className="flex gap-3">
                  <SmartImage src={p.image} alt={p.name} ratio="1/1" className="h-20 w-20 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-foreground">{p.name}</span>
                      <Toggle checked={p.active} onChange={() => toggleActive(p.id)} label={`切換「${p.name}」上下架`} />
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge variant="neutral" size="sm">{categoryLabel(p.category)}</Badge>
                      {p.surprise && (
                        <Badge variant="accent" size="sm">
                          <Sparkles className="h-3 w-3" /> 福袋
                        </Badge>
                      )}
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="tabular font-semibold text-foreground">{currency(p.price)}</span>
                      <span className="tabular text-xs text-muted-foreground line-through">{currency(p.originalPrice)}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <StockBar left={p.stockLeft} total={p.totalStock} />
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/store-admin/products/${p.id}`}
                      aria-label={`編輯 ${p.name}`}
                      className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setToDelete(p)}
                      aria-label={`刪除 ${p.name}`}
                      className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* 刪除確認 */}
      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="刪除商品"
        footer={
          <>
            <Button variant="ghost" onClick={() => setToDelete(null)}>取消</Button>
            <Button variant="danger" leftIcon={Trash2} onClick={confirmDelete}>確認刪除</Button>
          </>
        }
      >
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-sm text-muted-foreground">
            確定要刪除「<span className="font-medium text-foreground">{toDelete?.name}</span>」嗎?此動作無法復原。
          </p>
        </div>
      </Modal>
    </div>
  )
}
