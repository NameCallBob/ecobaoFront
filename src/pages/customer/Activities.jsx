import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { CalendarHeart, Calendar, ArrowRight, CalendarX2 } from 'lucide-react'
import { getActivities } from '@/lib/api'
import { Badge, SmartImage, Container, EmptyState } from '@/components/ui'
import { formatDate } from '@/lib/format'

function ActivityCard({ activity, index }) {
  const reduce = useReducedMotion()
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        to={`/activity/${activity.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-card transition-shadow duration-300 cursor-pointer hover:shadow-lift focus-visible:shadow-lift"
      >
        <div className="relative">
          <SmartImage src={activity.cover} alt={`${activity.title} 活動封面`} ratio="16/9" />
          {activity.tag && (
            <span className="absolute left-3 top-3">
              <Badge variant="accent" size="md" className="shadow-soft">
                {activity.tag}
              </Badge>
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Calendar size={14} aria-hidden="true" />
            <time dateTime={activity.date} className="tabular">
              {formatDate(activity.date)}
            </time>
          </p>
          <h2 className="mt-2 font-serif text-lg font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
            {activity.title}
          </h2>
          {activity.subtitle && (
            <p className="mt-1 text-sm font-medium text-primary/80">{activity.subtitle}</p>
          )}
          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
            {activity.excerpt}
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            閱讀更多
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </span>
        </div>
      </Link>
    </motion.article>
  )
}

export default function Activities() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    getActivities()
      .then((res) => {
        if (alive) setActivities(res)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="bg-background">
      {/* 標題區 */}
      <section className="border-b border-border bg-muted/40">
        <Container className="py-14 sm:py-20">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-primary">
            <CalendarHeart size={16} aria-hidden="true" />
            最新活動
          </span>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            一起參與惜食行動
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground">
            惜食挑戰、在地小農聯名、校園計畫與永續成果——歡迎加入我們正在進行的每一場永續行動。
          </p>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-3xl border border-border bg-surface">
                <div className="aspect-video skeleton rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-24 skeleton" />
                  <div className="h-5 w-3/4 skeleton" />
                  <div className="h-4 w-full skeleton" />
                  <div className="h-4 w-2/3 skeleton" />
                </div>
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <EmptyState
            icon={CalendarX2}
            title="目前沒有進行中的活動"
            description="敬請期待,我們正在籌備更多惜食行動。"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((a, i) => (
              <ActivityCard key={a.id} activity={a} index={i} />
            ))}
          </div>
        )}
      </Container>
    </div>
  )
}
