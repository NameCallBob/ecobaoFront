import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Sprout,
  Leaf,
  Recycle,
  Utensils,
  Globe2,
  Target,
  HeartHandshake,
  Quote,
  Code2,
  ArrowRight,
} from 'lucide-react'
import { Badge, SmartImage, Container } from '@/components/ui'
import { cn } from '@/lib/cn'

// Unsplash 圖片(SmartImage 於載入失敗時會退回品牌佔位)
const IMG = (id, w = 1100) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`

// 錨點區塊
const SECTIONS = [
  { id: 'mission', label: '我們的理念' },
  { id: 'naming', label: '命名發想' },
  { id: 'reduce', label: '從食開始' },
  { id: 'future', label: '永續未來' },
  { id: 'sdgs', label: 'SDGs 目標' },
  { id: 'developer', label: '開發者的話' },
]

/** 進場動畫包裝(尊重 prefers-reduced-motion) */
function Reveal({ children, delay = 0, className }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** 圖文交錯區塊 */
function FeatureRow({ id, eyebrow, title, image, imageAlt, reverse, children }) {
  return (
    <section
      id={id}
      className="scroll-mt-24 py-14 sm:py-20 border-b border-border/60 last:border-0"
    >
      <div
        className={cn(
          'grid items-center gap-8 lg:gap-14 lg:grid-cols-2',
        )}
      >
        <Reveal className={cn(reverse && 'lg:order-2')}>
          <div className="overflow-hidden rounded-3xl shadow-card">
            <SmartImage src={image} alt={imageAlt} ratio="4/3" />
          </div>
        </Reveal>
        <Reveal delay={0.1} className={cn(reverse && 'lg:order-1')}>
          <div className="max-w-xl">
            {eyebrow && (
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
                {eyebrow}
              </p>
            )}
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {title}
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground">
              {children}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function About() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(SECTIONS[0].id)
  const observerRef = useRef(null)

  // 追蹤目前捲動到的區塊,標示側邊錨點
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean)
    if (!('IntersectionObserver' in window) || els.length === 0) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )
    els.forEach((el) => io.observe(el))
    observerRef.current = io
    return () => io.disconnect()
  }, [])

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest text-primary-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgb(16 185 129 / 0.5), transparent 45%), radial-gradient(circle at 80% 30%, rgb(217 119 6 / 0.35), transparent 40%)',
          }}
        />
        <Container className="relative py-20 sm:py-28">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={reduce ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <Badge
              variant="primary"
              className="bg-primary-foreground/15 text-primary-foreground"
            >
              <Sprout size={14} aria-hidden="true" />
              關於環飽 EcoBǎo
            </Badge>
            <h1 className="mt-5 font-serif text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
              惜食,是對土地
              <br className="hidden sm:block" />
              最溫柔的溫柔。
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">
              環飽是一個剩食訂購媒合平台,以更友善的價格,把店家當日的美味餘食送到你手中。
              我們相信,好好吃完一份食物,就是每個人都能做到的永續行動。
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary-foreground px-6 text-base font-medium text-forest shadow-soft transition-colors cursor-pointer hover:bg-primary-foreground/90 focus-visible:bg-primary-foreground/90"
              >
                逛逛剩食福袋
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a
                href="#mission"
                className="inline-flex h-12 items-center rounded-xl border border-primary-foreground/30 px-6 text-base font-medium text-primary-foreground transition-colors cursor-pointer hover:bg-primary-foreground/10 focus-visible:bg-primary-foreground/10"
              >
                了解我們的理念
              </a>
            </div>
          </motion.div>
        </Container>
      </section>

      <Container className="py-6">
        <div className="lg:grid lg:grid-cols-[200px_1fr] lg:gap-12">
          {/* 側邊錨點 */}
          <aside className="hidden lg:block">
            <nav
              aria-label="頁面章節導覽"
              className="sticky top-24 border-l border-border pl-4"
            >
              <ul className="space-y-1">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      aria-current={active === s.id ? 'true' : undefined}
                      className={cn(
                        'block rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer',
                        active === s.id
                          ? 'bg-primary/10 font-semibold text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* 主內容 */}
          <div className="min-w-0">
            <FeatureRow
              id="mission"
              eyebrow="我們的理念"
              title="讓每一份食物,都被好好對待"
              image={IMG('1498837167922-ddd27525d352')}
              imageAlt="色彩豐富的當季蔬果擺盤"
            >
              <p>
                每天,無數店家在打烊前仍留有新鮮、美味卻賣不完的食物。這些「剩食」並非壞掉,
                只是來不及被享用。環飽想做的,是把這份餘量,媒合給願意惜食的人。
              </p>
              <p>
                我們不生產食物,而是搭起一座橋——讓店家減少浪費與丟棄成本,讓消費者用更好的價格,
                吃到安心的美味。惜食與省荷包,可以同時發生。
              </p>
            </FeatureRow>

            <FeatureRow
              id="naming"
              eyebrow="命名發想"
              title="環飽 EcoBǎo:吃得環保,也吃得飽足"
              image={IMG('1466637574441-749b8f19452f')}
              imageAlt="盛裝著溫熱餐點的碗"
              reverse
            >
              <p>
                「環飽」取自「環保」的諧音——把對環境的友善,藏進日常的一餐一飯裡。
                同時也是「環境」加上「吃飽」的心願:讓珍惜環境與填飽肚子,不再是二選一。
              </p>
              <p>
                英文名 <span className="font-medium text-foreground">EcoBǎo</span> 則由{' '}
                <span className="font-medium text-foreground">eco</span>(生態、環保)與{' '}
                <span className="font-medium text-foreground">Bǎo</span>(「飽」的漢語拼音)組成,
                中西合璧,傳遞同一個理念:讓永續飲食,成為一種輕鬆的生活選擇。
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Badge variant="primary">
                  <Leaf size={14} aria-hidden="true" />
                  eco · 環保
                </Badge>
                <Badge variant="accent">
                  <Utensils size={14} aria-hidden="true" />
                  Bǎo · 吃飽
                </Badge>
              </div>
            </FeatureRow>

            <FeatureRow
              id="reduce"
              eyebrow="減少剩食"
              title="減少剩食,從「食」開始"
              image={IMG('1542838132-92c53300491e')}
              imageAlt="市場裡新鮮的蔬菜攤位"
            >
              <p>
                永續聽起來很遠,其實可以很近。它不一定是宏大的口號,也可以是——
                今天選了一份即期福袋,而不是讓它被丟進廚餘桶。
              </p>
              <p>
                每一次的購買,都是一次選擇。當越來越多人願意把「剩食」看成「還很好吃的食物」,
                浪費就會少一點,土地的負擔也會輕一點。改變,從我們吃的每一餐開始。
              </p>
            </FeatureRow>

            <FeatureRow
              id="future"
              eyebrow="我們的願景"
              title="創造一個永續的綠色未來"
              image={IMG('1500937386664-56d1dfef3854')}
              imageAlt="陽光下綠意盎然的農田"
              reverse
            >
              <p>
                我們期待有一天,「惜食」不再需要被特別提倡,而是像隨手關燈、自備環保杯一樣,
                成為理所當然的日常。
              </p>
              <p>
                環飽希望串連起店家、消費者與土地,讓餘食流動到需要的人手中,
                一步一步,朝著一個更少浪費、更有溫度的綠色未來前進。
              </p>
            </FeatureRow>

            {/* SDGs 區塊 */}
            <section id="sdgs" className="scroll-mt-24 py-14 sm:py-20">
              <Reveal>
                <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                  永續發展目標
                </p>
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                  我們正在努力對齊的 SDGs
                </h2>
                <p className="mt-3 max-w-2xl text-base text-muted-foreground">
                  聯合國永續發展目標(SDGs)是全球共同的行動指引。環飽以剩食媒合為起點,
                  持續朝以下兩項目標努力。
                </p>
              </Reveal>

              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <Reveal>
                  <div className="h-full rounded-3xl border border-border bg-surface p-7 shadow-card">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/12 text-accent">
                        <HeartHandshake size={26} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-accent">SDGs 2</p>
                        <h3 className="font-serif text-lg font-bold text-foreground">
                          消除飢餓
                        </h3>
                      </div>
                    </div>
                    <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                      當仍可食用的食物被大量丟棄,而另一端卻有人吃不飽,是資源分配的浪費。
                      環飽讓餘食以更親民的價格流動,期望減少可食用食物的損耗,
                      讓食物被好好珍惜、被好好吃完。
                    </p>
                  </div>
                </Reveal>

                <Reveal delay={0.1}>
                  <div className="h-full rounded-3xl border border-border bg-surface p-7 shadow-card">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/12 text-primary">
                        <Recycle size={26} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-primary">SDGs 12</p>
                        <h3 className="font-serif text-lg font-bold text-foreground">
                          責任消費與生產
                        </h3>
                      </div>
                    </div>
                    <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                      永續的消費,是把資源用在對的地方。透過媒合店家餘食,
                      我們希望鼓勵更有意識的消費選擇,讓「不浪費」成為店家與消費者
                      都能參與的日常實踐。
                    </p>
                  </div>
                </Reveal>
              </div>
            </section>

            {/* 開發者的話 */}
            <section
              id="developer"
              className="scroll-mt-24 py-14 sm:py-20 border-t border-border/60"
            >
              <Reveal>
                <div className="relative overflow-hidden rounded-3xl bg-muted p-8 sm:p-12">
                  <Quote
                    size={80}
                    aria-hidden="true"
                    className="absolute -right-2 -top-2 text-primary/10"
                  />
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-primary">
                    <Code2 size={16} aria-hidden="true" />
                    開發者的話
                  </span>
                  <blockquote className="mt-4 max-w-3xl font-serif text-xl sm:text-2xl font-medium leading-relaxed text-foreground">
                    「環飽起源於一群學生的專題。我們沒有辦法立刻改變世界,
                    但我們相信,只要讓惜食變得更容易一點,願意伸手的人就會多一點。
                    謝謝每一位選擇環飽的你,一起把剩食,變成剛剛好的溫飽。」
                  </blockquote>
                  <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
                    <Globe2 size={16} aria-hidden="true" className="text-primary" />
                    環飽 EcoBǎo 開發團隊
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-10 flex flex-col items-start gap-4 rounded-3xl border border-border bg-surface p-8 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <Target size={22} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <h3 className="font-serif text-lg font-bold text-foreground">
                        準備好一起惜食了嗎?
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        用一份福袋,開始你的永續飲食日常。
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/menu"
                    className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-primary px-6 text-base font-medium text-primary-foreground shadow-soft transition-colors cursor-pointer hover:bg-primary-dark focus-visible:bg-primary-dark"
                  >
                    開始逛剩食
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            </section>
          </div>
        </div>
      </Container>
    </div>
  )
}
