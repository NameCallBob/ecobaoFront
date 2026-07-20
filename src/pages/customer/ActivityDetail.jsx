import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Calendar, ArrowLeft, ArrowRight, CalendarSearch } from 'lucide-react'
import { getActivity, getActivities } from '@/lib/api'
import { Badge, SmartImage, Container, EmptyState } from '@/components/ui'
import { formatDate } from '@/lib/format'

export default function ActivityDetail() {
  const { id } = useParams()
  const [activity, setActivity] = useState(null)
  const [others, setOthers] = useState([])
  const [loading, setLoading] = useState(true)
  const reduce = useReducedMotion()

  useEffect(() => {
    let alive = true
    setLoading(true)
    Promise.all([getActivity(id), getActivities()])
      .then(([act, all]) => {
        if (!alive) return
        setActivity(act)
        setOthers(all.filter((a) => a.id !== id).slice(0, 3))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [id])

  if (loading) {
    return (
      <Container className="py-12">
        <div className="mx-auto max-w-3xl space-y-6" aria-hidden="true">
          <div className="h-6 w-32 skeleton" />
          <div className="aspect-video skeleton rounded-3xl" />
          <div className="h-8 w-2/3 skeleton" />
          <div className="h-4 w-full skeleton" />
          <div className="h-4 w-5/6 skeleton" />
        </div>
      </Container>
    )
  }

  if (!activity) {
    return (
      <Container className="py-16">
        <EmptyState
          icon={CalendarSearch}
          title="找不到這個活動"
          description="這個活動可能已結束或連結有誤,先去看看其他正在進行的活動吧。"
          action={
            <Link
              to="/activities"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground shadow-soft transition-colors cursor-pointer hover:bg-primary-dark focus-visible:bg-primary-dark"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              回活動列表
            </Link>
          }
        />
      </Container>
    )
  }

  return (
    <div className="bg-background">
      {/* Hero cover */}
      <section className="relative">
        <div className="relative h-[42vh] min-h-[280px] w-full overflow-hidden sm:h-[52vh]">
          <SmartImage
            src={activity.cover}
            alt={`${activity.title} 活動封面`}
            ratio="16/9"
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/35 to-transparent"
          />
        </div>

        <Container className="relative">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="-mt-24 rounded-3xl border border-border bg-surface p-6 shadow-lift sm:-mt-28 sm:p-9"
          >
            <div className="flex flex-wrap items-center gap-3">
              {activity.tag && <Badge variant="accent" size="md">{activity.tag}</Badge>}
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar size={14} aria-hidden="true" />
                <time dateTime={activity.date} className="tabular">
                  {formatDate(activity.date)}
                </time>
              </span>
            </div>
            <h1 className="mt-4 font-serif text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-foreground">
              {activity.title}
            </h1>
            {activity.subtitle && (
              <p className="mt-3 text-lg text-primary">{activity.subtitle}</p>
            )}
            {activity.excerpt && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {activity.excerpt}
              </p>
            )}
          </motion.div>
        </Container>
      </section>

      {/* 內文分節 */}
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <article className="space-y-10">
            {(activity.sections || []).map((sec, i) => (
              <motion.section
                key={i}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                {sec.h && (
                  <h2 className="flex items-start gap-3 font-serif text-xl sm:text-2xl font-bold text-foreground">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-6 w-1 shrink-0 rounded-full bg-primary"
                    />
                    {sec.h}
                  </h2>
                )}
                {sec.p && (
                  <p className="mt-3 pl-4 text-base leading-relaxed text-muted-foreground">
                    {sec.p}
                  </p>
                )}
              </motion.section>
            ))}
          </article>

          {/* 回列表 */}
          <div className="mt-12 border-t border-border pt-8">
            <Link
              to="/activities"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors cursor-pointer hover:text-primary-dark"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              回活動列表
            </Link>
          </div>
        </div>

        {/* 其他活動推薦 */}
        {others.length > 0 && (
          <div className="mx-auto mt-16 max-w-5xl">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-foreground">
              其他活動
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((a) => (
                <Link
                  key={a.id}
                  to={`/activity/${a.id}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-card transition-shadow duration-300 cursor-pointer hover:shadow-lift focus-visible:shadow-lift"
                >
                  <div className="relative">
                    <SmartImage src={a.cover} alt={`${a.title} 活動封面`} ratio="16/9" />
                    {a.tag && (
                      <span className="absolute left-3 top-3">
                        <Badge variant="accent" className="shadow-soft">{a.tag}</Badge>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar size={14} aria-hidden="true" />
                      <time dateTime={a.date} className="tabular">{formatDate(a.date)}</time>
                    </p>
                    <h3 className="mt-2 font-serif text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                      {a.title}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      閱讀更多
                      <ArrowRight
                        size={16}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
    </div>
  )
}
