import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Sparkles, Leaf, Store, ArrowRight } from 'lucide-react'
import { useAuth, useToast } from '@/context'
import { demoUser } from '@/data/user'
import { Button, Input, Checkbox, Container } from '@/components/ui'
import Logo from '@/components/layout/Logo'

export default function Login() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const reduce = useReducedMotion()

  const from = location.state?.from || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (!email.trim()) next.email = '請輸入 Email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = 'Email 格式不正確'
    if (!password) next.password = '請輸入密碼'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    // demo:不接真後端,直接以 demo 身分登入
    setTimeout(() => {
      login(email.trim())
      toast.success('登入成功,歡迎回來!')
      navigate(from, { replace: true })
    }, 400)
  }

  const handleDemo = () => {
    login(demoUser.email)
    toast.success(`已以 demo 帳號登入,歡迎 ${demoUser.name}!`)
    navigate(from, { replace: true })
  }

  return (
    <div className="bg-background">
      <Container className="py-10 sm:py-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={reduce ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-border bg-surface shadow-lift lg:grid-cols-2"
        >
          {/* 品牌側欄 */}
          <aside className="relative hidden overflow-hidden bg-forest p-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 25% 20%, rgb(16 185 129 / 0.55), transparent 45%), radial-gradient(circle at 85% 80%, rgb(217 119 6 / 0.3), transparent 45%)',
              }}
            />
            <div className="relative">
              <Logo size={44} className="[&_span]:text-primary-foreground" />
            </div>
            <div className="relative">
              <Leaf size={40} className="mb-5 text-primary-light" aria-hidden="true" />
              <h2 className="font-serif text-3xl font-bold leading-tight">
                歡迎回來,
                <br />
                一起繼續惜食。
              </h2>
              <p className="mt-4 max-w-xs text-base leading-relaxed text-primary-foreground/80">
                登入後即可下單剩食福袋、追蹤訂單,累積屬於你的減碳足跡。
              </p>
            </div>
            <p className="relative text-sm text-primary-foreground/70">
              好好吃完一份食物,就是最實在的永續行動。
            </p>
          </aside>

          {/* 表單 */}
          <div className="p-7 sm:p-10">
            <div className="mb-8 lg:hidden">
              <Logo size={40} />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              會員登入
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              還沒有帳號?{' '}
              <Link
                to="/register"
                className="font-medium text-primary transition-colors cursor-pointer hover:text-primary-dark"
              >
                立即註冊
              </Link>
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
              <div className="relative">
                <Mail
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-[38px] text-muted-foreground"
                />
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={errors.email}
                  placeholder="you@example.com"
                  className="pl-11"
                />
              </div>

              <div className="relative">
                <Lock
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-[38px] text-muted-foreground"
                />
                <Input
                  label="密碼"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                  placeholder="請輸入密碼"
                  className="px-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? '隱藏密碼' : '顯示密碼'}
                  className="absolute right-2 top-[30px] grid h-9 w-9 place-items-center rounded-lg text-muted-foreground transition-colors cursor-pointer hover:text-foreground focus-visible:text-foreground"
                >
                  {showPw ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <Checkbox
                  label="記住我"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <button
                  type="button"
                  onClick={() => toast.info('demo 版本暫不提供密碼重設')}
                  className="text-sm text-muted-foreground transition-colors cursor-pointer hover:text-foreground"
                >
                  忘記密碼?
                </button>
              </div>

              <Button type="submit" fullWidth size="lg" loading={submitting}>
                登入
              </Button>
            </form>

            {/* 分隔 */}
            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">或</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <Button
              type="button"
              variant="outline"
              fullWidth
              size="lg"
              leftIcon={Sparkles}
              onClick={handleDemo}
            >
              一鍵體驗 demo 帳號
            </Button>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              免註冊,立即以 {demoUser.name} 的身分逛逛環飽。
            </p>

            <Link
              to="/store-login"
              className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground transition-colors cursor-pointer hover:text-primary"
            >
              <Store size={16} aria-hidden="true" />
              我是商家,前往商家登入
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </Container>
    </div>
  )
}
