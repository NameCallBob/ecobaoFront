import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Home, UtensilsCrossed, Compass, Leaf } from 'lucide-react'
import { Container } from '@/components/ui'

export default function NotFound() {
  const reduce = useReducedMotion()
  return (
    <div className="grid min-h-[70vh] place-items-center bg-background">
      <Container className="py-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-lg text-center"
        >
          {/* 插畫感圖示 */}
          <div className="relative mx-auto mb-8 grid h-32 w-32 place-items-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/15 to-accent/15"
            />
            <motion.span
              aria-hidden="true"
              className="absolute -right-1 -top-1 text-primary/50"
              animate={reduce ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Leaf size={28} />
            </motion.span>
            <UtensilsCrossed size={52} className="relative text-primary" aria-hidden="true" />
          </div>

          <p className="font-serif text-6xl font-bold tracking-tight text-primary tabular">
            404
          </p>
          <h1 className="mt-3 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            這一頁,好像被吃掉了
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
            你要找的頁面不存在,或連結已經失效。別擔心,還有滿滿的剩食福袋在等你。
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-base font-medium text-primary-foreground shadow-soft transition-colors cursor-pointer hover:bg-primary-dark focus-visible:bg-primary-dark"
            >
              <Home size={18} aria-hidden="true" />
              回首頁
            </Link>
            <Link
              to="/menu"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-border bg-surface px-6 text-base font-medium text-foreground transition-colors cursor-pointer hover:bg-muted focus-visible:bg-muted"
            >
              <Compass size={18} aria-hidden="true" />
              逛逛剩食
            </Link>
          </div>
        </motion.div>
      </Container>
    </div>
  )
}
