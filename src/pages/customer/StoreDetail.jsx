import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  MapPin,
  Clock,
  Phone,
  Instagram,
  Facebook,
  Navigation,
  Store as StoreIcon,
  ShieldAlert,
  UtensilsCrossed,
  Star,
  ArrowLeft,
} from 'lucide-react'
import { getStore, getProducts, getReviews } from '@/lib/api'
import { categoryLabel } from '@/data/categories'
import { allergenLabel } from '@/data/allergens'
import { formatDate } from '@/lib/format'
import { useToast } from '@/context/ToastContext'
import {
  Container,
  Button,
  Badge,
  Rating,
  SmartImage,
  EmptyState,
  Tabs,
  TabList,
  Tab,
  TabPanel,
  StarInput,
  Textarea,
} from '@/components/ui'
import { ProductCard, ProductCardSkeleton } from '@/features'
import mapImg from '@/assets/img/map.png'

export default function StoreDetail() {
  const { id } = useParams()
  const { toast } = useToast()

  const [status, setStatus] = useState('loading') // loading | ready | notfound
  const [store, setStore] = useState(null)
  const [products, setProducts] = useState([])
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    let alive = true
    setStatus('loading')
    getStore(id).then((s) => {
      if (!alive) return
      if (!s) {
        setStatus('notfound')
        return
      }
      setStore(s)
      setStatus('ready')
      getProducts({ storeId: id }).then((d) => alive && setProducts(d))
      getReviews(id).then((d) => alive && setReviews(d))
    })
    return () => {
      alive = false
    }
  }, [id])

  if (status === 'notfound') {
    return (
      <Container className="py-16">
        <EmptyState
          icon={StoreIcon}
          title="找不到這間店家"
          description="這間店可能已經打烊或連結有誤。回到剩食列表,探索其他惜食好店吧。"
          action={
            <Link
              to="/menu"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-base font-medium text-primary-foreground shadow-soft transition-colors hover:bg-primary-dark cursor-pointer"
            >
              <UtensilsCrossed size={20} aria-hidden="true" />
              逛其他剩食
            </Link>
          }
        />
      </Container>
    )
  }

  if (status === 'loading' || !store) {
    return <StoreDetailSkeleton />
  }

  return (
    <div>
      {/* ============ Hero cover ============ */}
      <div className="relative">
        <div className="relative h-56 w-full sm:h-72 lg:h-80">
          <SmartImage
            src={store.cover || store.image}
            alt={`${store.name} 店面`}
            ratio="16/9"
            className="absolute inset-0 h-full w-full"
            imgClassName="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/20 to-transparent" />
        </div>

        <Container className="relative">
          <div className="-mt-16 rounded-2xl border border-border bg-surface p-5 shadow-lift sm:-mt-20 sm:p-6">
            <Link
              to="/menu"
              className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              返回逛剩食
            </Link>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
                    {store.name}
                  </h1>
                  {store.tags?.slice(0, 2).map((t) => (
                    <Badge key={t} variant="primary" size="sm">
                      {t}
                    </Badge>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                  <Rating value={store.rating ?? 0} count={store.reviewCount} size={16} />
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={14} aria-hidden="true" />
                    {categoryLabel(store.category)} · {store.area}
                  </span>
                  {store.distanceKm != null && (
                    <span className="tabular inline-flex items-center gap-1">
                      <Navigation size={14} aria-hidden="true" />
                      {store.distanceKm} km
                    </span>
                  )}
                </div>
                {store.hours && (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock size={14} aria-hidden="true" />
                    {store.hours}
                  </p>
                )}
              </div>

              {/* 社群連結 */}
              <div className="flex items-center gap-2">
                {store.ig && (
                  <SocialLink href={store.ig} label={`${store.name} Instagram`} icon={Instagram} />
                )}
                {store.fb && (
                  <SocialLink href={store.fb} label={`${store.name} Facebook`} icon={Facebook} />
                )}
                {store.phone && (
                  <SocialLink href={`tel:${store.phone}`} label={`撥打 ${store.name}`} icon={Phone} />
                )}
              </div>
            </div>

            {store.story && (
              <p className="mt-4 max-w-3xl border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
                {store.story}
              </p>
            )}
          </div>
        </Container>
      </div>

      {/* ============ Tabs ============ */}
      <Container className="py-8 sm:py-10">
        <Tabs defaultValue="products">
          <TabList ariaLabel="店家內容" className="overflow-x-auto">
            <Tab value="products">
              剩食商品{products.length > 0 && ` (${products.length})`}
            </Tab>
            <Tab value="reviews">評價 ({reviews.length})</Tab>
            <Tab value="info">店家資訊</Tab>
          </TabList>

          {/* 剩食商品 */}
          <TabPanel value="products" className="pt-6">
            {products.length === 0 ? (
              <EmptyState
                icon={UtensilsCrossed}
                title="今日暫無剩食"
                description="這間店今天的餘食可能已經被珍惜完了,明天再來看看吧!"
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} storeName={store.name} />
                ))}
              </div>
            )}
          </TabPanel>

          {/* 評價 */}
          <TabPanel value="reviews" className="pt-6">
            <ReviewsPanel
              store={store}
              reviews={reviews}
              onSubmit={(rv) => {
                setReviews((prev) => [rv, ...prev])
                toast.success('感謝你的評價!已送出(demo)')
              }}
            />
          </TabPanel>

          {/* 店家資訊 */}
          <TabPanel value="info" className="pt-6">
            <StoreInfoPanel store={store} products={products} />
          </TabPanel>
        </Tabs>
      </Container>
    </div>
  )
}

/* ---------- 社群 icon 連結 ---------- */
function SocialLink({ href, label, icon: Icon }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
      aria-label={label}
      className="inline-grid h-11 w-11 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-primary cursor-pointer focus-visible:outline-none"
    >
      <Icon size={18} aria-hidden="true" />
    </a>
  )
}

/* ---------- 評價面板 ---------- */
function ReviewsPanel({ store, reviews, onSubmit }) {
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const dist = useMemo(() => {
    const buckets = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    reviews.forEach((r) => {
      const k = Math.round(r.rating)
      if (buckets[k] != null) buckets[k] += 1
    })
    return buckets
  }, [reviews])

  const avg = useMemo(() => {
    if (!reviews.length) return store.rating ?? 0
    return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
  }, [reviews, store])

  const submit = (e) => {
    e.preventDefault()
    if (rating === 0) {
      setError('請先點選星等')
      return
    }
    onSubmit({
      id: `rv-new-${Date.now()}`,
      author: '你',
      rating,
      text: text.trim() || '（未留下文字評論）',
      date: new Date().toISOString(),
    })
    setRating(0)
    setText('')
    setError('')
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
      {/* 分佈 + 表單 */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="tabular font-serif text-4xl font-bold text-foreground">
                {avg.toFixed(1)}
              </p>
              <Rating value={avg} showText={false} size={16} className="mt-1" />
              <p className="mt-1 text-xs text-muted-foreground">{reviews.length} 則評價</p>
            </div>
            <div className="flex-1 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = dist[star]
                const pct = reviews.length ? (count / reviews.length) * 100 : 0
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="tabular inline-flex w-6 items-center gap-0.5 text-xs text-muted-foreground">
                      {star}
                      <Star size={10} className="fill-accent text-accent" aria-hidden="true" />
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-accent transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="tabular w-5 text-right text-xs text-muted-foreground">
                      {count}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* 撰寫評論(demo) */}
        <form
          onSubmit={submit}
          className="rounded-2xl border border-border bg-surface p-5 shadow-soft"
        >
          <h3 className="font-serif text-lg font-semibold text-foreground">分享你的體驗</h3>
          <p className="mt-1 text-sm text-muted-foreground">你的評價會鼓勵更多人一起惜食。</p>
          <div className="mt-3">
            <StarInput value={rating} onChange={(v) => { setRating(v); setError('') }} />
          </div>
          {error && <p className="mt-1 text-sm text-danger">{error}</p>}
          <div className="mt-3">
            <Textarea
              label="評論內容"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="說說這次的取貨與美味體驗…"
              rows={3}
            />
          </div>
          <Button type="submit" className="mt-4" fullWidth>
            送出評價
          </Button>
        </form>
      </div>

      {/* 評論列表 */}
      <div>
        {reviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="還沒有評價"
            description="成為第一個分享體驗的人吧!"
          />
        ) : (
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="rounded-2xl border border-border bg-surface p-4 shadow-soft"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/12 font-serif text-sm font-semibold text-primary">
                      {r.author.trim().charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{r.author}</p>
                      <Rating value={r.rating} showText={false} size={13} />
                    </div>
                  </div>
                  <time className="tabular text-xs text-muted-foreground" dateTime={r.date}>
                    {formatDate(r.date)}
                  </time>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/* ---------- 店家資訊面板 ---------- */
function StoreInfoPanel({ store, products }) {
  const allergenSet = useMemo(() => {
    const set = new Set()
    products.forEach((p) => (p.allergens || []).forEach((a) => set.add(a)))
    return [...set]
  }, [products])

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* 基本資訊 */}
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h3 className="font-serif text-lg font-semibold text-foreground">店家資訊</h3>
        <InfoRow icon={MapPin} label="地址">
          {store.address || store.area}
        </InfoRow>
        {store.hours && (
          <InfoRow icon={Clock} label="營業時間">
            {store.hours}
          </InfoRow>
        )}
        {store.phone && (
          <InfoRow icon={Phone} label="聯絡電話">
            <a href={`tel:${store.phone}`} className="tabular text-primary hover:underline cursor-pointer">
              {store.phone}
            </a>
          </InfoRow>
        )}
        {store.intro && (
          <InfoRow icon={StoreIcon} label="關於店家">
            {store.intro}
          </InfoRow>
        )}
      </div>

      {/* 靜態地圖示意 */}
      <div className="overflow-hidden rounded-2xl border border-border shadow-soft">
        <div className="relative">
          <img
            src={mapImg}
            alt={`${store.name} 位置示意地圖`}
            className="h-48 w-full object-cover"
          />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-lift">
              <MapPin size={18} aria-hidden="true" />
            </span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 p-4">
          <p className="text-sm text-muted-foreground">{store.address || store.area}</p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              store.address || store.name,
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline cursor-pointer"
          >
            <Navigation size={14} aria-hidden="true" />
            導航
          </a>
        </div>
      </div>

      {/* 過敏原說明 */}
      <div className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-soft lg:col-span-2">
        <h3 className="inline-flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
          <ShieldAlert size={18} className="text-warning" aria-hidden="true" />
          過敏原說明
        </h3>
        {allergenSet.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground">
              本店商品可能含有以下過敏原,對特定食材過敏者請留意,並於取貨時向店家再次確認:
            </p>
            <div className="flex flex-wrap gap-2">
              {allergenSet.map((a) => (
                <Badge key={a} variant="warning" size="md">
                  {allergenLabel(a)}
                </Badge>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            目前商品未標示特定過敏原。若有疑慮,仍建議取貨時向店家確認。
          </p>
        )}
      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
        <Icon size={16} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="text-sm text-foreground">{children}</div>
      </div>
    </div>
  )
}

/* ---------- 載入骨架 ---------- */
function StoreDetailSkeleton() {
  return (
    <div>
      <div className="skeleton h-56 w-full rounded-none sm:h-72 lg:h-80" aria-hidden="true" />
      <Container className="relative">
        <div className="-mt-16 rounded-2xl border border-border bg-surface p-6 shadow-lift sm:-mt-20">
          <div className="skeleton h-7 w-1/2" />
          <div className="mt-3 skeleton h-4 w-2/3" />
          <div className="mt-4 skeleton h-16 w-full" />
        </div>
      </Container>
      <Container className="py-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </Container>
    </div>
  )
}
