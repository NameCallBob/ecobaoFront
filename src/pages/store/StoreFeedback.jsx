import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, MessageSquareHeart, Reply, Send, CornerDownRight, X } from 'lucide-react'
import { Card, Button, Textarea, Badge, Rating, EmptyState } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDate } from '@/lib/format'
import { useToast } from '@/context/ToastContext'
import { store, REVIEWS } from './_shared'

// 依店家評論數與平均評分,推導星等分佈(補充展示用)
function buildDistribution() {
  const total = store?.reviewCount ?? REVIEWS.length
  const weights = { 5: 0.66, 4: 0.24, 3: 0.07, 2: 0.02, 1: 0.01 }
  const dist = {}
  let acc = 0
  ;[5, 4, 3, 2].forEach((s) => {
    dist[s] = Math.round(total * weights[s])
    acc += dist[s]
  })
  dist[1] = Math.max(0, total - acc)
  return dist
}

const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待回覆' },
  { key: 'replied', label: '已回覆' },
]

export default function StoreFeedback() {
  const { toast } = useToast()
  const distribution = useMemo(buildDistribution, [])
  const total = Object.values(distribution).reduce((s, n) => s + n, 0)
  const average = store?.rating ?? 0

  const [replies, setReplies] = useState({}) // { [reviewId]: replyText }
  const [openId, setOpenId] = useState(null)
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState('all')

  const visible = REVIEWS.filter((r) => {
    if (filter === 'pending') return !replies[r.id]
    if (filter === 'replied') return !!replies[r.id]
    return true
  })

  function openReply(id) {
    setOpenId(id)
    setDraft(replies[id] || '')
  }

  function submitReply(id) {
    if (!draft.trim()) {
      toast.error('請輸入回覆內容')
      return
    }
    setReplies((prev) => ({ ...prev, [id]: draft.trim() }))
    setOpenId(null)
    setDraft('')
    toast.success('已送出回覆')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">顧客回饋</h1>
        <p className="mt-1 text-muted-foreground">回應顧客評論,累積店家好口碑。</p>
      </div>

      {/* 評分總覽 */}
      <Card className="grid grid-cols-1 gap-6 p-5 sm:p-6 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center justify-center border-border pb-4 text-center md:border-r md:pb-0 md:pr-8">
          <span className="font-serif text-5xl font-bold tabular text-foreground">{average.toFixed(1)}</span>
          <Rating value={average} size={18} showText={false} className="mt-2" />
          <p className="mt-2 text-sm text-muted-foreground">
            共 <span className="tabular">{total.toLocaleString('zh-TW')}</span> 則評價
          </p>
        </div>
        <ul className="flex flex-col justify-center gap-2">
          {[5, 4, 3, 2, 1].map((s) => {
            const count = distribution[s] || 0
            const pct = total ? Math.round((count / total) * 100) : 0
            return (
              <li key={s} className="flex items-center gap-3 text-sm">
                <span className="inline-flex w-10 shrink-0 items-center gap-1 tabular text-muted-foreground">
                  {s}
                  <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${s} 星 ${pct}%`}>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-12 shrink-0 text-right tabular text-muted-foreground">{pct}%</span>
              </li>
            )
          })}
        </ul>
      </Card>

      {/* 篩選 */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.key
          const count =
            f.key === 'all'
              ? REVIEWS.length
              : f.key === 'pending'
                ? REVIEWS.filter((r) => !replies[r.id]).length
                : REVIEWS.filter((r) => !!replies[r.id]).length
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={active}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground',
              )}
            >
              {f.label}
              <span className={cn('tabular', active ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* 評論列表 */}
      {visible.length === 0 ? (
        <Card>
          <EmptyState icon={MessageSquareHeart} title="沒有符合的評論" description="切換上方篩選以檢視其他評論。" />
        </Card>
      ) : (
        <div className="space-y-4">
          {visible.map((r) => {
            const replied = replies[r.id]
            const isOpen = openId === r.id
            return (
              <Card key={r.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 font-medium text-primary">
                      {r.user.slice(0, 1)}
                    </span>
                    <div>
                      <p className="font-medium text-foreground">{r.user}</p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <Rating value={r.rating} size={13} showText={false} />
                        <span className="text-xs text-muted-foreground">{formatDate(r.date)}</span>
                      </div>
                    </div>
                  </div>
                  {replied ? (
                    <Badge variant="success">已回覆</Badge>
                  ) : (
                    <Badge variant="warning">待回覆</Badge>
                  )}
                </div>

                <p className="mt-3 text-sm leading-relaxed text-foreground">{r.text}</p>

                {r.tags?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.tags.map((t) => (
                      <Badge key={t} variant="neutral" size="sm">{t}</Badge>
                    ))}
                  </div>
                )}

                {/* 已送出的店家回覆 */}
                {replied && !isOpen && (
                  <div className="mt-4 flex gap-2 rounded-2xl bg-muted/60 p-3.5">
                    <CornerDownRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-primary">{store?.name} 回覆</p>
                      <p className="mt-1 text-sm text-foreground">{replied}</p>
                    </div>
                  </div>
                )}

                {/* 回覆編輯區 */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4">
                        <Textarea
                          label={`回覆 ${r.user}`}
                          rows={3}
                          placeholder="謝謝您的支持,期待再次為您服務…"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                        />
                        <div className="mt-3 flex justify-end gap-2">
                          <Button variant="ghost" size="sm" leftIcon={X} onClick={() => setOpenId(null)}>
                            取消
                          </Button>
                          <Button size="sm" leftIcon={Send} onClick={() => submitReply(r.id)}>
                            送出回覆
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {!isOpen && (
                  <div className="mt-4">
                    <Button variant="outline" size="sm" leftIcon={Reply} onClick={() => openReply(r.id)}>
                      {replied ? '編輯回覆' : '回覆'}
                    </Button>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
