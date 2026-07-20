import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Store,
  Mail,
  Lock,
  Sparkles,
  Leaf,
  TrendingUp,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react'
import { Button, Input } from '@/components/ui'
import Logo from '@/components/layout/Logo'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { demoStore } from '@/data/user'

const HIGHLIGHTS = [
  { icon: TrendingUp, title: '即時營運儀表板', desc: '訂單、營收、拯救餐點一目了然' },
  { icon: Leaf, title: '把剩食變收益', desc: '未售完餐點化為驚喜福袋,減少浪費' },
  { icon: ShieldCheck, title: '取貨碼核銷', desc: '四碼快速核對,出餐不出錯' },
]

export default function StoreLogin() {
  const navigate = useNavigate()
  const { loginStore } = useAuth()
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})

  function validate() {
    const next = {}
    if (!email.trim()) next.email = '請輸入店家 Email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Email 格式不正確'
    if (!password) next.password = '請輸入密碼'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    loginStore(email.trim())
    toast.success(`歡迎回來,${demoStore.name}!`)
    setTimeout(() => navigate('/store-admin'), 400)
  }

  function handleDemo() {
    setSubmitting(true)
    loginStore()
    toast.success('已進入商家 demo 後台')
    setTimeout(() => navigate('/store-admin'), 300)
  }

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-2">
      {/* 品牌側欄 */}
      <aside className="relative hidden overflow-hidden bg-forest text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgb(16 185 129 / 0.5), transparent 45%), radial-gradient(circle at 80% 70%, rgb(217 119 6 / 0.35), transparent 40%)',
          }}
        />
        <div className="relative">
          <Link to="/" className="inline-flex cursor-pointer items-center gap-2 text-white/90 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="text-sm">回到環飽首頁</span>
          </Link>
          <div className="mt-10 [&_*]:!text-white">
            <Logo size={40} />
          </div>
          <h1 className="mt-8 max-w-md font-serif text-4xl font-bold leading-tight">
            讓每一份餐點
            <br />
            都被好好珍惜
          </h1>
          <p className="mt-4 max-w-sm text-base text-white/80">
            環飽商家後台,協助你把當日餘量轉為收益,同時為地球減碳。
          </p>
        </div>

        <ul className="relative mt-10 space-y-5">
          {HIGHLIGHTS.map((h) => {
            const Icon = h.icon
            return (
              <li key={h.title} className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/12 backdrop-blur">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium">{h.title}</p>
                  <p className="text-sm text-white/70">{h.desc}</p>
                </div>
              </li>
            )
          })}
        </ul>

        <p className="relative text-sm text-white/60">
          已有超過 200 家在地店家一起惜食
        </p>
      </aside>

      {/* 表單側 */}
      <main className="flex min-h-dvh items-center justify-center px-5 py-10 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          <div className="mb-8 lg:hidden">
            <Link to="/" aria-label="環飽首頁" className="cursor-pointer">
              <Logo size={34} />
            </Link>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            <Store className="h-4 w-4" aria-hidden="true" />
            商家登入
          </span>
          <h2 className="mt-4 font-serif text-3xl font-bold text-foreground">歡迎回來</h2>
          <p className="mt-2 text-muted-foreground">登入以管理你的剩食商品與訂單。</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            <Input
              type="email"
              label="店家 Email"
              placeholder="volcano.store@ecobao.tw"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
            />
            <Input
              type="password"
              label="密碼"
              placeholder="請輸入密碼"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            />

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex cursor-pointer items-center gap-2 text-muted-foreground">
                <input type="checkbox" className="h-4 w-4 rounded accent-primary" defaultChecked />
                記住我
              </label>
              <button type="button" className="cursor-pointer font-medium text-primary hover:text-primary-dark">
                忘記密碼?
              </button>
            </div>

            <Button type="submit" fullWidth size="lg" loading={submitting} leftIcon={Lock}>
              登入後台
            </Button>
          </form>

          <div className="my-6 flex items-center gap-4">
            <span className="h-px flex-1 bg-border" />
            <span className="text-sm text-muted-foreground">或</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            fullWidth
            size="lg"
            leftIcon={Sparkles}
            onClick={handleDemo}
            className="border-accent/40 text-accent hover:bg-accent/10"
          >
            一鍵體驗商家 demo
          </Button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-sm text-muted-foreground">
            <Mail className="h-4 w-4" aria-hidden="true" />
            demo 帳號 {demoStore.email} · 密碼 {demoStore.passwordHint}
          </p>
        </motion.div>
      </main>
    </div>
  )
}
