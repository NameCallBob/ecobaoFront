import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Search,
  ArrowRight,
  Leaf,
  UtensilsCrossed,
  ShoppingBag,
  PackageCheck,
  Sparkles,
  Globe2,
  Store as StoreIcon,
  ChevronRight,
} from 'lucide-react'
import {
  getImpactStats,
  getCategories,
  getFeaturedProducts,
  getStores,
} from '@/lib/api'
import { Button, SectionHeading, SmartImage, Container } from '@/components/ui'
import {
  ProductCard,
  ProductCardSkeleton,
  StoreCard,
  StoreCardSkeleton,
  Reveal,
  Stagger,
  StaggerItem,
  AnimatedNumber,
} from '@/features'

const HERO_IMG =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1000&q=70&auto=format&fit=crop'

const STEPS = [
  {
    icon: UtensilsCrossed,
    title: '挑選剩食',
    desc: '瀏覽附近店家當日的即期美味與驚喜福袋,用更好的價格找到心儀的一份。',
  },
  {
    icon: ShoppingBag,
    title: '線上下單',
    desc: '選好加入購物車、線上完成付款,取得專屬取貨碼,簡單又安心。',
  },
  {
    icon: PackageCheck,
    title: '到店取貨',
    desc: '於指定取貨時段到店出示取貨碼,帶走美味,也帶走一份對地球的溫柔。',
  },
]

export default function Home() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [query, setQuery] = useState('')

  const [stats, setStats] = useState(null)
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState(null) // null = loading
  const [stores, setStores] = useState(null)

  useEffect(() => {
    let alive = true
    getImpactStats().then((d) => alive && setStats(d))
    getCategories().then((d) => alive && setCategories(d))
    getFeaturedProducts().then((d) => alive && setFeatured(d))
    getStores({ sort: 'rating', limit: 4 }).then((d) => alive && setStores(d))
    return () => {
      alive = false
    }
  }, [])

  const impactItems = useMemo(
    () =>
      stats
        ? [
            { label: '拯救餐點', value: stats.savedMeals, suffix: ' 份', icon: UtensilsCrossed },
            { label: '減少碳排', value: stats.co2SavedTons, suffix: ' 噸', icon: Leaf },
            { label: '合作店家', value: stats.storeCount, suffix: ' 家', icon: StoreIcon },
          ]
        : [],
    [stats],
  )

  const onSearch = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/menu?search=${encodeURIComponent(q)}` : '/menu')
  }

  return (
    <div>
      {/* ============ Hero ============ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background">
        {/* 有機背景形狀 */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute right-0 top-1/3 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        </div>

        <Container className="relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-14 lg:py-24">
          <div>
            <motion.span
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
            >
              <Leaf size={14} aria-hidden="true" />
              惜食,從每一餐開始
            </motion.span>

            <motion.h1
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              讓每一份美味,
              <br className="hidden sm:block" />
              <span className="text-primary">都不被浪費</span>
            </motion.h1>

            <motion.p
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 max-w-xl text-lg text-muted-foreground"
            >
              環飽 EcoBǎo 媒合在地店家的當日餘食,以更友善的價格送到你手中。
              吃得安心、吃得划算,也為地球減少一份浪費。
            </motion.p>

            {/* 搜尋列 */}
            <motion.form
              onSubmit={onSearch}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 flex items-center gap-2 rounded-2xl border border-border bg-surface p-2 shadow-card focus-within:ring-2 focus-within:ring-ring"
              role="search"
            >
              <label htmlFor="hero-search" className="sr-only">
                搜尋剩食、店家或料理
              </label>
              <Search size={20} className="ml-2 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                id="hero-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜尋店家、料理或驚喜福袋…"
                className="h-11 min-w-0 flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <Button type="submit" size="md" className="shrink-0">
                搜尋
              </Button>
            </motion.form>

            {/* CTA */}
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 flex flex-wrap gap-3"
            >
              <Button size="lg" leftIcon={UtensilsCrossed} onClick={() => navigate('/menu')}>
                開始逛剩食
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate('/about')}
              >
                了解我們
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
            </motion.div>
          </div>

          {/* 右側視覺 */}
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="overflow-hidden rounded-[2rem] shadow-lift">
              <SmartImage
                src={HERO_IMG}
                alt="店家將新鮮餘食打包成惜食福袋"
                ratio="4/3"
              />
            </div>
            {/* 浮動小卡 */}
            <motion.div
              animate={reduce ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 pr-4 shadow-lift sm:-left-6"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/12 text-primary">
                <Sparkles size={22} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">驚喜福袋</p>
                <p className="text-xs text-muted-foreground">最低 3 折起</p>
              </div>
            </motion.div>
          </motion.div>
        </Container>

        {/* 影響力數字 */}
        <Container className="relative pb-14 sm:pb-20">
          <div className="grid grid-cols-3 gap-3 rounded-2xl border border-border bg-surface/70 p-4 shadow-soft backdrop-blur-sm sm:gap-6 sm:p-6">
            {(impactItems.length ? impactItems : [0, 1, 2]).map((item, i) =>
              stats ? (
                <div key={item.label} className="text-center">
                  <p className="font-serif text-2xl font-bold text-primary sm:text-4xl">
                    <AnimatedNumber value={item.value} />
                    <span className="text-lg sm:text-2xl">{item.suffix}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{item.label}</p>
                </div>
              ) : (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="skeleton h-8 w-20" />
                  <div className="skeleton h-3 w-14" />
                </div>
              ),
            )}
          </div>
        </Container>
      </section>

      {/* ============ 分類 ============ */}
      <section className="py-14 sm:py-20">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="想吃點什麼"
              title="探索食物分類"
              description="從烘焙、日式到手搖飲,找到你今天最想珍惜的那一味。"
            />
          </Reveal>

          <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {categories.map((c) => (
              <StaggerItem key={c.id}>
                <Link
                  to={`/menu?category=${c.id}`}
                  className="group relative block overflow-hidden rounded-2xl shadow-card cursor-pointer focus-visible:outline-none"
                  aria-label={`瀏覽${c.ft}分類`}
                >
                  <SmartImage
                    src={c.img}
                    alt={c.ft}
                    ratio="1/1"
                    imgClassName="transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/10 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-3 font-serif text-base font-semibold text-white sm:text-lg">
                    {c.ft}
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* ============ 今日精選剩食 ============ */}
      <section className="bg-muted/40 py-14 sm:py-20">
        <Container>
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="限量供應"
              title="今日精選剩食"
              description="折扣最深、最搶手的即期美味,售完即止。"
            />
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline cursor-pointer"
            >
              查看全部
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>

          <Stagger className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured === null
              ? Array.from({ length: 4 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))
              : featured.slice(0, 8).map((p) => (
                  <StaggerItem key={p.id} className="h-full">
                    <ProductCard product={p} />
                  </StaggerItem>
                ))}
          </Stagger>
        </Container>
      </section>

      {/* ============ 運作方式 ============ */}
      <section className="py-14 sm:py-20">
        <Container>
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="怎麼運作"
              title="三步驟,輕鬆惜食"
              description="從挑選到取貨,環飽讓惜食變得簡單而美好。"
              className="mx-auto"
            />
          </Reveal>

          <Stagger className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => {
              const Icon = step.icon
              return (
                <StaggerItem key={step.title}>
                  <div className="relative h-full rounded-2xl border border-border bg-surface p-6 shadow-soft">
                    <span className="tabular absolute right-5 top-5 font-serif text-4xl font-bold text-primary/12">
                      {i + 1}
                    </span>
                    <span className="inline-grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                      <Icon size={26} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-serif text-xl font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {step.desc}
                    </p>
                  </div>
                </StaggerItem>
              )
            })}
          </Stagger>
        </Container>
      </section>

      {/* ============ 推薦店家 ============ */}
      <section className="bg-muted/40 py-14 sm:py-20">
        <Container>
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="口碑之選"
              title="高評價推薦店家"
              description="惜食夥伴中最受喜愛的幾間,用心對待每一份餘食。"
            />
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline cursor-pointer"
            >
              探索更多
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>

          <Stagger className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stores === null
              ? Array.from({ length: 4 }).map((_, i) => <StoreCardSkeleton key={i} />)
              : stores.map((s) => (
                  <StaggerItem key={s.id} className="h-full">
                    <StoreCard store={s} />
                  </StaggerItem>
                ))}
          </Stagger>
        </Container>
      </section>

      {/* ============ 永續理念 CTA ============ */}
      <section className="py-14 sm:py-20">
        <Container>
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-forest px-6 py-14 text-center shadow-lift sm:px-12 sm:py-20">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
                <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-accent/15 blur-3xl" />
              </div>
              <div className="relative mx-auto max-w-2xl">
                <span className="inline-grid h-14 w-14 place-items-center rounded-2xl bg-white/10 text-white">
                  <Globe2 size={28} aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-serif text-3xl font-bold text-white sm:text-4xl">
                  每一次惜食,都是對地球的溫柔
                </h2>
                <p className="mt-4 text-base text-white/80 sm:text-lg">
                  臺灣每年浪費的食物驚人,而剩食不等於壞掉。加入環飽,讓當日的美味被珍惜,
                  一起減少浪費、降低碳排,把善意留在餐桌上。
                </p>
                {stats && (
                  <p className="mt-6 text-sm text-white/70">
                    截至目前,環飽社群已累積{' '}
                    <span className="tabular font-semibold text-white">
                      {stats.memberCount.toLocaleString('zh-TW')}
                    </span>{' '}
                    位惜食夥伴共同響應。
                  </p>
                )}
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="bg-white text-forest hover:bg-white/90"
                    onClick={() => navigate('/about')}
                  >
                    認識環飽理念
                    <ArrowRight size={18} aria-hidden="true" />
                  </Button>
                  <Button
                    size="lg"
                    className="bg-primary text-primary-foreground hover:bg-primary-dark"
                    leftIcon={UtensilsCrossed}
                    onClick={() => navigate('/menu')}
                  >
                    立即逛剩食
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}
