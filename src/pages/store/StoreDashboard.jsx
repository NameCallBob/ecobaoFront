import { Link } from 'react-router-dom'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LabelList,
  PieChart,
  Pie,
} from 'recharts'
import {
  ShoppingBag,
  Wallet,
  Leaf,
  Star,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Inbox,
  MessageSquareHeart,
  ExternalLink,
  Clock,
} from 'lucide-react'
import { Card, Badge, Rating, EmptyState } from '@/components/ui'
import { currency } from '@/lib/format'
import { cn } from '@/lib/cn'
import {
  store,
  KPI,
  SERIES_7D,
  TOP_PRODUCTS,
  SURPLUS_SPLIT,
  ACTIVE_ORDERS,
  REVIEWS,
  ORDER_STATUS,
  CHART,
  ChartTooltip,
} from './_shared'

const nf = (n) => Number(n).toLocaleString('zh-TW')

function KpiCard({ icon: Icon, label, value, sub, trend, tint }) {
  const up = trend >= 0
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <span className={cn('grid h-11 w-11 place-items-center rounded-2xl', tint)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        {trend != null && (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular',
              up ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger',
            )}
          >
            {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {up ? '+' : ''}
            {trend}%
          </span>
        )}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-serif text-3xl font-bold tabular text-foreground">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </Card>
  )
}

function ChartCard({ title, desc, action, children, className }) {
  return (
    <Card className={cn('flex flex-col p-5', className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-semibold text-foreground">{title}</h3>
          {desc && <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  )
}

export default function StoreDashboard() {
  const surplusTotal = SURPLUS_SPLIT.reduce((s, d) => s + d.value, 0)
  const pending = ACTIVE_ORDERS.filter((o) => o.status === 'new')

  return (
    <div className="space-y-6">
      {/* 標題列 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-foreground sm:text-3xl">
            {store?.name} · 營運總覽
          </h1>
        </div>
        <Link
          to={`/store/${store?.id}`}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          查看店家頁
        </Link>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={ShoppingBag}
          label="今日訂單"
          value={nf(KPI.todayOrders)}
          sub="含進行中與已完成"
          trend={KPI.ordersTrend}
          tint="bg-primary/12 text-primary"
        />
        <KpiCard
          icon={Wallet}
          label="今日營收"
          value={currency(KPI.todayRevenue)}
          sub="剩食優惠價合計"
          trend={KPI.revenueTrend}
          tint="bg-accent/12 text-accent"
        />
        <KpiCard
          icon={Leaf}
          label="已拯救餐點"
          value={nf(KPI.savedMealsTotal)}
          sub={`今日 +${KPI.savedMealsToday} 份`}
          trend={KPI.savedTrend}
          tint="bg-success/12 text-success"
        />
        <KpiCard
          icon={Star}
          label="平均評分"
          value={KPI.avgRating.toFixed(1)}
          sub={`來自 ${nf(KPI.reviewCount)} 則評價`}
          trend={KPI.ratingTrend}
          tint="bg-warning/12 text-warning"
        />
      </div>

      {/* 圖表列 1 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="近 7 日營收"
          desc="長條為每日營收,滑鼠移入可見訂單數"
          className="lg:col-span-2"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SERIES_7D} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={CHART.grid} strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 12 }} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={48}
                  tick={{ fill: CHART.axis, fontSize: 12 }}
                  tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                />
                <Tooltip cursor={{ fill: CHART.primarySoft }} content={<ChartTooltip money />} />
                <Bar dataKey="revenue" name="營收" fill={CHART.primary} radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="餐點組成" desc="驚喜福袋 vs 一般餐點(份)">
          {surplusTotal === 0 ? (
            <EmptyState icon={Leaf} title="尚無銷售資料" />
          ) : (
            <>
              <div className="relative h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<ChartTooltip unit=" 份" />} />
                    <Pie
                      data={SURPLUS_SPLIT}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={82}
                      paddingAngle={2}
                      strokeWidth={2}
                      stroke={CHART.surface}
                    >
                      {SURPLUS_SPLIT.map((d) => (
                        <Cell key={d.name} fill={d.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-serif text-2xl font-bold tabular text-foreground">{nf(surplusTotal)}</span>
                  <span className="text-xs text-muted-foreground">總份數</span>
                </div>
              </div>
              <ul className="mt-4 space-y-2">
                {SURPLUS_SPLIT.map((d) => {
                  const pct = Math.round((d.value / surplusTotal) * 100)
                  return (
                    <li key={d.name} className="flex items-center gap-2 text-sm">
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: d.fill }} aria-hidden="true" />
                      <span className="text-foreground">{d.name}</span>
                      <span className="ml-auto tabular text-muted-foreground">
                        {nf(d.value)} 份 · {pct}%
                      </span>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </ChartCard>
      </div>

      {/* 圖表列 2 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="熱銷商品" desc="近 30 日售出份數" className="lg:col-span-2">
          {TOP_PRODUCTS.length === 0 ? (
            <EmptyState icon={ShoppingBag} title="尚無銷售資料" />
          ) : (
            <div className="w-full" style={{ height: Math.max(180, TOP_PRODUCTS.length * 56) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={TOP_PRODUCTS}
                  margin={{ top: 4, right: 40, left: 8, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} stroke={CHART.grid} strokeDasharray="3 3" />
                  <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: CHART.axis, fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    width={110}
                    tick={{ fill: CHART.axis, fontSize: 12 }}
                  />
                  <Tooltip cursor={{ fill: CHART.primarySoft }} content={<ChartTooltip unit=" 份" />} />
                  <Bar dataKey="qty" name="售出份數" fill={CHART.primary} radius={[0, 6, 6, 0]} maxBarSize={30}>
                    <LabelList dataKey="qty" position="right" className="tabular" fill={CHART.axis} fontSize={12} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* 近期回饋 */}
        <Card className="flex flex-col p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-foreground">近期回饋</h3>
            <Link to="/store-admin/feedback" className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark">
              全部
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {REVIEWS.length === 0 ? (
            <EmptyState icon={MessageSquareHeart} title="尚無評論" />
          ) : (
            <ul className="space-y-4">
              {REVIEWS.slice(0, 3).map((r) => (
                <li key={r.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">{r.user}</span>
                    <Rating value={r.rating} size={13} showText={false} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.text}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* 待處理訂單快捷 */}
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Inbox className="h-5 w-5 text-info" aria-hidden="true" />
            <h3 className="font-serif text-lg font-semibold text-foreground">待處理訂單</h3>
            {pending.length > 0 && <Badge variant="info">{pending.length}</Badge>}
          </div>
          <Link to="/store-admin/orders" className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark">
            前往訂單看板
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {pending.length === 0 ? (
          <EmptyState icon={Inbox} title="目前沒有待處理訂單" description="新訂單將即時顯示於此。" />
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {pending.slice(0, 6).map((o) => {
              const cfg = ORDER_STATUS[o.status]
              return (
                <li key={o.id} className="rounded-2xl border border-border bg-background/60 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-medium text-foreground">{o.id}</span>
                    <Badge variant={cfg.badge}>{cfg.label}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm text-muted-foreground">
                    {o.items.map((it) => `${it.name}×${it.qty}`).join('、')}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      取貨 {o.pickupWindow?.start}–{o.pickupWindow?.end}
                    </span>
                    <span className="font-semibold tabular text-foreground">{currency(o.total)}</span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
