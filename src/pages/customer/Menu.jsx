import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  Map as MapIcon,
  Sparkles,
  X,
  UtensilsCrossed,
  MapPin,
  Navigation,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { getCategories, getProducts } from '@/lib/api'
import { categoryLabel } from '@/data/categories'
import { storeById } from '@/data/stores'
import { discountPercent } from '@/lib/format'
import {
  Container,
  Select,
  Checkbox,
  Button,
  Badge,
  Modal,
  EmptyState,
  Rating,
  SmartImage,
} from '@/components/ui'
import {
  ProductCard,
  ProductCardSkeleton,
  Reveal,
} from '@/features'
import mapImg from '@/assets/img/map.png'

const SORT_OPTIONS = [
  { value: 'recommended', label: '推薦排序' },
  { value: 'distance', label: '距離最近' },
  { value: 'rating', label: '評分最高' },
  { value: 'discount', label: '折扣最多' },
]

/** 依店家資料為商品排序 */
function sortProducts(list, sort) {
  const withStore = list.map((p) => ({ p, s: storeById(p.storeId) }))
  switch (sort) {
    case 'distance':
      withStore.sort((a, b) => (a.s?.distanceKm ?? Infinity) - (b.s?.distanceKm ?? Infinity))
      break
    case 'rating':
      withStore.sort((a, b) => (b.s?.rating ?? 0) - (a.s?.rating ?? 0))
      break
    case 'discount':
      withStore.sort(
        (a, b) =>
          discountPercent(b.p.originalPrice, b.p.price) -
          discountPercent(a.p.originalPrice, a.p.price),
      )
      break
    case 'recommended':
    default:
      // 綜合:折扣深 + 店家評分,售完排後
      withStore.sort((a, b) => {
        const soldA = (a.p.stockLeft ?? 0) <= 0 ? 1 : 0
        const soldB = (b.p.stockLeft ?? 0) <= 0 ? 1 : 0
        if (soldA !== soldB) return soldA - soldB
        const scoreA =
          discountPercent(a.p.originalPrice, a.p.price) + (a.s?.rating ?? 0) * 8
        const scoreB =
          discountPercent(b.p.originalPrice, b.p.price) + (b.s?.rating ?? 0) * 8
        return scoreB - scoreA
      })
      break
  }
  return withStore.map((x) => x.p)
}

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || 'all'
  const search = searchParams.get('search') || ''

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState(null) // null = loading
  const [sort, setSort] = useState('recommended')
  const [onlySurprise, setOnlySurprise] = useState(false)
  const [view, setView] = useState('grid') // grid | map
  const [searchInput, setSearchInput] = useState(search)
  const [filterOpen, setFilterOpen] = useState(false)

  useEffect(() => {
    getCategories().then(setCategories)
  }, [])

  // 搜尋輸入跟隨網址(例如從首頁帶入)
  useEffect(() => {
    setSearchInput(search)
  }, [search])

  // 讀取商品(依 category / search / onlySurprise)
  useEffect(() => {
    let alive = true
    setProducts(null)
    getProducts({
      category: category === 'all' ? undefined : category,
      search: search || undefined,
      onlySurprise: onlySurprise || undefined,
    }).then((d) => {
      if (alive) setProducts(d)
    })
    return () => {
      alive = false
    }
  }, [category, search, onlySurprise])

  const sorted = useMemo(
    () => (products ? sortProducts(products, sort) : null),
    [products, sort],
  )

  // 地圖檢視:由結果彙整出店家
  const resultStores = useMemo(() => {
    if (!sorted) return []
    const ids = [...new Set(sorted.map((p) => p.storeId))]
    return ids.map((id) => storeById(id)).filter(Boolean)
  }, [sorted])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value && value !== 'all') next.set(key, value)
    else next.delete(key)
    setSearchParams(next, { replace: true })
  }

  const onSubmitSearch = (e) => {
    e.preventDefault()
    updateParam('search', searchInput.trim())
  }

  const resetFilters = () => {
    setOnlySurprise(false)
    setSort('recommended')
    const next = new URLSearchParams(searchParams)
    next.delete('category')
    setSearchParams(next, { replace: true })
  }

  const hasActiveFilter = category !== 'all' || onlySurprise || !!search

  /* ---------- 篩選控制(側欄 / 底部 sheet 共用) ---------- */
  const FilterControls = ({ inSheet = false }) => (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">食物分類</h3>
        <div className={cn('flex flex-wrap gap-2', inSheet && 'gap-2')}>
          <CategoryChip
            active={category === 'all'}
            onClick={() => updateParam('category', 'all')}
          >
            全部
          </CategoryChip>
          {categories.map((c) => (
            <CategoryChip
              key={c.id}
              active={category === c.id}
              onClick={() => updateParam('category', c.id)}
            >
              {c.ft}
            </CategoryChip>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">篩選條件</h3>
        <Checkbox
          label="只看驚喜福袋"
          checked={onlySurprise}
          onChange={(e) => setOnlySurprise(e.target.checked)}
        />
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold text-foreground">排序方式</h3>
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          options={SORT_OPTIONS}
          aria-label="排序方式"
        />
      </div>

      {hasActiveFilter && (
        <Button variant="ghost" size="sm" leftIcon={X} onClick={resetFilters}>
          清除篩選
        </Button>
      )}
    </div>
  )

  return (
    <div className="py-8 sm:py-10">
      <Container>
        {/* 標題 */}
        <Reveal>
          <div className="max-w-2xl">
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
              逛剩食
            </p>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              今日惜食,等你帶走
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              瀏覽附近店家的即期美味與驚喜福袋,用更好的價格珍惜每一份食物。
            </p>
          </div>
        </Reveal>

        {/* 搜尋 + 檢視切換 */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <form onSubmit={onSubmitSearch} role="search" className="flex-1">
            <label htmlFor="menu-search" className="sr-only">
              搜尋剩食或料理
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 focus-within:ring-2 focus-within:ring-ring">
              <Search size={18} className="shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                id="menu-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="搜尋料理、福袋…"
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <Button type="submit" size="sm" className="my-1">
                搜尋
              </Button>
            </div>
          </form>

          <div className="flex items-center gap-2">
            {/* 行動:篩選鈕 */}
            <Button
              variant="outline"
              size="md"
              leftIcon={SlidersHorizontal}
              onClick={() => setFilterOpen(true)}
              className="lg:hidden"
            >
              篩選
              {hasActiveFilter && (
                <span className="ml-1 h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              )}
            </Button>

            {/* 檢視切換 */}
            <div
              className="inline-flex rounded-xl border border-border bg-surface p-1"
              role="group"
              aria-label="檢視方式"
            >
              <ViewToggle active={view === 'grid'} onClick={() => setView('grid')} icon={LayoutGrid} label="格狀檢視" />
              <ViewToggle active={view === 'map'} onClick={() => setView('map')} icon={MapIcon} label="地圖檢視" />
            </div>
          </div>
        </div>

        {/* 進行中的分類 chips(所有裝置頂部快速切換) */}
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
          <CategoryChip active={category === 'all'} onClick={() => updateParam('category', 'all')}>
            全部
          </CategoryChip>
          {categories.map((c) => (
            <CategoryChip
              key={c.id}
              active={category === c.id}
              onClick={() => updateParam('category', c.id)}
            >
              {c.ft}
            </CategoryChip>
          ))}
        </div>

        {/* 主體:桌機側欄 + 結果 */}
        <div className="mt-6 flex gap-8">
          {/* 桌機側欄 */}
          <aside className="hidden w-60 shrink-0 lg:block">
            <div className="sticky top-24 rounded-2xl border border-border bg-surface p-5 shadow-soft">
              <FilterControls />
            </div>
          </aside>

          {/* 結果 */}
          <div className="min-w-0 flex-1">
            {/* 結果摘要 */}
            <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {sorted && (
                <span>
                  共 <span className="tabular font-semibold text-foreground">{sorted.length}</span> 項剩食
                </span>
              )}
              {category !== 'all' && (
                <Badge variant="primary" size="sm">
                  {categoryLabel(category)}
                </Badge>
              )}
              {onlySurprise && (
                <Badge variant="accent" size="sm">
                  <Sparkles size={12} aria-hidden="true" />
                  驚喜福袋
                </Badge>
              )}
              {search && (
                <Badge variant="neutral" size="sm">
                  「{search}」
                </Badge>
              )}
            </div>

            {/* 載入中 */}
            {sorted === null ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : sorted.length === 0 ? (
              <EmptyState
                icon={UtensilsCrossed}
                title="找不到符合的剩食"
                description="試著調整分類或關鍵字,或看看其他店家的今日餘食。"
                action={
                  <Button variant="outline" onClick={resetFilters}>
                    清除篩選條件
                  </Button>
                }
              />
            ) : view === 'grid' ? (
              /* 格狀檢視 */
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {sorted.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              /* 地圖檢視(靜態示意) */
              <MapView stores={resultStores} products={sorted} />
            )}
          </div>
        </div>
      </Container>

      {/* 行動:底部 sheet 篩選 */}
      <Modal open={filterOpen} onClose={() => setFilterOpen(false)} title="篩選與排序">
        <FilterControls inSheet />
        <div className="mt-6">
          <Button fullWidth onClick={() => setFilterOpen(false)}>
            查看結果
          </Button>
        </div>
      </Modal>
    </div>
  )
}

/* ---------- 分類 chip ---------- */
function CategoryChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors cursor-pointer',
        'focus-visible:outline-none',
        active
          ? 'bg-primary text-primary-foreground shadow-soft'
          : 'border border-border bg-surface text-muted-foreground hover:text-foreground hover:bg-muted',
      )}
    >
      {children}
    </button>
  )
}

/* ---------- 檢視切換鈕 ---------- */
function ViewToggle({ active, onClick, icon: Icon, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        'inline-grid h-9 w-9 place-items-center rounded-lg transition-colors cursor-pointer focus-visible:outline-none',
        active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  )
}

/* ---------- 地圖檢視(靜態示意,不接真地圖) ---------- */
function MapView({ stores, products }) {
  // 為每家店以其 id 產生穩定的相對座標(百分比),散佈在示意地圖上
  const pins = stores.map((s, i) => {
    return {
      store: s,
      left: 12 + ((Math.abs(Math.sin(s.lng * 12.9898)) * 100) % 76),
      top: 14 + ((Math.abs(Math.cos(s.lat * 78.233)) * 100) % 68),
      index: i + 1,
    }
  })

  const countByStore = (id) => products.filter((p) => p.storeId === id).length

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      {/* 示意地圖 */}
      <div className="relative overflow-hidden rounded-2xl border border-border shadow-soft">
        <img
          src={mapImg}
          alt="店家分布示意地圖"
          className="h-72 w-full object-cover sm:h-[28rem]"
        />
        <div className="absolute inset-0 bg-forest-deep/10" aria-hidden="true" />
        {pins.map((pin) => (
          <span
            key={pin.store.id}
            className="absolute -translate-x-1/2 -translate-y-full"
            style={{ left: `${pin.left}%`, top: `${pin.top}%` }}
          >
            <span className="flex flex-col items-center">
              <span className="tabular flex h-8 min-w-8 items-center justify-center gap-0.5 rounded-full bg-primary px-2 text-xs font-semibold text-primary-foreground shadow-lift">
                <MapPin size={12} aria-hidden="true" />
                {pin.index}
              </span>
            </span>
          </span>
        ))}
        <div className="absolute bottom-3 left-3 rounded-lg bg-surface/90 px-3 py-1.5 text-xs text-muted-foreground shadow-soft backdrop-blur-sm">
          示意地圖 · 共 {stores.length} 家店
        </div>
      </div>

      {/* 店家清單 */}
      <ul className="space-y-3">
        {stores.map((s, i) => (
          <li key={s.id}>
            <Link
              to={`/store/${s.id}`}
              className="group flex gap-3 rounded-2xl border border-border bg-surface p-3 shadow-soft transition-shadow hover:shadow-card cursor-pointer focus-visible:outline-none"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                <SmartImage src={s.image} alt={s.name} ratio="1/1" />
                <span className="tabular absolute left-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-[0.65rem] font-semibold text-primary-foreground">
                  {i + 1}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="line-clamp-1 font-serif text-base font-semibold text-foreground">
                  {s.name}
                </h3>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Navigation size={11} aria-hidden="true" />
                  {s.area}
                  {s.distanceKm != null && (
                    <span className="tabular">· {s.distanceKm} km</span>
                  )}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <Rating value={s.rating ?? 0} count={s.reviewCount} size={13} showText={false} />
                  <span className="text-xs text-primary">
                    {countByStore(s.id)} 項剩食
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
