import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Search,
  ChevronDown,
  MessageCircleQuestion,
  Users,
  Store,
  Mail,
  SearchX,
} from 'lucide-react'
import { getFAQ } from '@/lib/api'
import { Tabs, TabList, Tab, TabPanel, Input, Container } from '@/components/ui'
import { cn } from '@/lib/cn'

/** 高亮搜尋關鍵字 */
function Highlight({ text, query }) {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-accent/20 px-0.5 text-accent-dark">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  )
}

/** 單一手風琴項目 */
function AccordionItem({ item, open, onToggle, query }) {
  const reduce = useReducedMotion()
  const panelId = `faq-panel-${item.id}`
  const btnId = `faq-btn-${item.id}`
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface transition-shadow hover:shadow-soft">
      <h3>
        <button
          type="button"
          id={btnId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer transition-colors hover:bg-muted/50 focus-visible:bg-muted/50"
        >
          <span className="font-medium text-foreground">
            <Highlight text={item.q} query={query} />
          </span>
          <ChevronDown
            size={20}
            aria-hidden="true"
            className={cn(
              'shrink-0 text-muted-foreground transition-transform duration-300',
              open && 'rotate-180 text-primary',
            )}
          />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            id={panelId}
            role="region"
            aria-labelledby={btnId}
            initial={reduce ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 pt-0 text-base leading-relaxed text-muted-foreground">
              <Highlight text={item.a} query={query} />
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** 分類手風琴清單 */
function FaqList({ items, query }) {
  const [openIds, setOpenIds] = useState(() => new Set())

  // 有搜尋字時,自動展開所有符合項目
  useEffect(() => {
    if (query) setOpenIds(new Set(items.map((i) => i.id)))
  }, [query, items])

  const toggle = (id) =>
    setOpenIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-14 text-center">
        <span className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-muted">
          <SearchX size={26} className="text-muted-foreground" aria-hidden="true" />
        </span>
        <p className="font-medium text-foreground">找不到相關問題</p>
        <p className="mt-1 text-sm text-muted-foreground">
          換個關鍵字,或直接聯絡我們吧。
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <AccordionItem
          key={item.id}
          item={item}
          open={openIds.has(item.id)}
          onToggle={() => toggle(item.id)}
          query={query}
        />
      ))}
    </div>
  )
}

export default function FAQ() {
  const [data, setData] = useState({ consumer: [], store: [] })
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    let alive = true
    getFAQ()
      .then((res) => {
        if (alive) setData(res)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const filter = useCallback(
    (list) => {
      const q = query.trim().toLowerCase()
      if (!q) return list
      return list.filter(
        (i) => i.q.toLowerCase().includes(q) || i.a.toLowerCase().includes(q),
      )
    },
    [query],
  )

  const consumer = useMemo(() => filter(data.consumer), [data.consumer, filter])
  const store = useMemo(() => filter(data.store), [data.store, filter])

  return (
    <div className="bg-background">
      {/* 標題區 */}
      <section className="border-b border-border bg-muted/40">
        <Container className="py-14 sm:py-20 text-center">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-primary">
            <MessageCircleQuestion size={16} aria-hidden="true" />
            常見問題
          </span>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            有問題嗎?我們幫你解答
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground">
            關於下單、取貨、成為合作店家的常見疑問,都整理在這裡。
          </p>

          {/* 搜尋 */}
          <div className="mx-auto mt-8 max-w-lg">
            <div className="relative">
              <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜尋問題關鍵字,例如「下單」「發票」"
                aria-label="搜尋常見問題"
                className="h-12 pl-11"
              />
            </div>
          </div>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          {loading ? (
            <div className="space-y-3" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-16 skeleton rounded-2xl" />
              ))}
            </div>
          ) : (
            <Tabs defaultValue="consumer">
              <TabList ariaLabel="常見問題對象" className="mb-8 justify-center">
                <Tab value="consumer" className="gap-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={16} aria-hidden="true" />
                    消費者
                    <span className="ml-0.5 text-xs text-muted-foreground">
                      ({consumer.length})
                    </span>
                  </span>
                </Tab>
                <Tab value="store" className="gap-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Store size={16} aria-hidden="true" />
                    商家
                    <span className="ml-0.5 text-xs text-muted-foreground">
                      ({store.length})
                    </span>
                  </span>
                </Tab>
              </TabList>

              <TabPanel value="consumer" className="mt-2">
                <FaqList items={consumer} query={query.trim()} />
              </TabPanel>
              <TabPanel value="store" className="mt-2">
                <FaqList items={store} query={query.trim()} />
              </TabPanel>
            </Tabs>
          )}

          {/* 底部 CTA */}
          <div className="mt-12 rounded-3xl bg-forest p-8 text-center sm:p-10">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-foreground/12">
              <Mail size={26} className="text-primary-foreground" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-serif text-xl sm:text-2xl font-bold text-primary-foreground">
              還有其他問題?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-base text-primary-foreground/80">
              沒找到你要的答案?歡迎直接與我們聯絡,我們很樂意為你解答。
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href="mailto:contact@ecobao.example"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary-foreground px-5 text-sm font-medium text-forest shadow-soft transition-colors cursor-pointer hover:bg-primary-foreground/90 focus-visible:bg-primary-foreground/90"
              >
                <Mail size={18} aria-hidden="true" />
                聯絡我們
              </a>
              <Link
                to="/about"
                className="inline-flex h-11 items-center rounded-xl border border-primary-foreground/30 px-5 text-sm font-medium text-primary-foreground transition-colors cursor-pointer hover:bg-primary-foreground/10 focus-visible:bg-primary-foreground/10"
              >
                認識環飽
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </div>
  )
}
