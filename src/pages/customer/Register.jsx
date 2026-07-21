import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { User, Mail, Lock, Eye, EyeOff, Store, ArrowRight, Sprout } from 'lucide-react'
import { useAuth, useToast } from '@/context'
import { Button, Input, Checkbox, Container } from '@/components/ui'
import Logo from '@/components/layout/Logo'

const BENEFITS = [
  '用更友善的價格,享用店家當日美味餘食',
  '累積你的減碳足跡與惜食成果',
  '搶先收到活動與合作店家優惠',
]

export default function Register() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const reduce = useReducedMotion()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    agree: false,
  })
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const setField = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!form.name.trim()) next.name = '請輸入姓名'
    if (!form.email.trim()) next.email = '請輸入 Email'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      next.email = 'Email 格式不正確'
    if (!form.password) next.password = '請設定密碼'
    else if (form.password.length < 6) next.password = '密碼至少需 6 個字元'
    if (!form.confirm) next.confirm = '請再次輸入密碼'
    else if (form.confirm !== form.password) next.confirm = '兩次輸入的密碼不一致'
    if (!form.agree) next.agree = '請先閱讀並同意服務條款'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    // demo:不接真後端,直接以 demo 身分建立帳號並登入
    setTimeout(() => {
      login(form.email.trim())
      toast.success(`註冊成功,歡迎加入環飽,${form.name.trim()}!`)
      navigate('/', { replace: true })
    }, 500)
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
                  'radial-gradient(circle at 20% 15%, rgb(16 185 129 / 0.55), transparent 45%), radial-gradient(circle at 90% 85%, rgb(217 119 6 / 0.3), transparent 45%)',
              }}
            />
            <div className="relative">
              <Logo size={44} className="[&_span]:text-primary-foreground" />
            </div>
            <div className="relative">
              <Sprout size={40} className="mb-5 text-primary-light" aria-hidden="true" />
              <h2 className="font-serif text-3xl font-bold leading-tight">
                加入環飽,
                <br />
                從一份福袋開始。
              </h2>
              <ul className="mt-6 space-y-3">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm text-primary-foreground/85">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-light"
                    />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <p className="relative text-sm text-primary-foreground/70">
              惜食與省荷包,可以同時發生。
            </p>
          </aside>

          {/* 表單 */}
          <div className="p-7 sm:p-10">
            <div className="mb-8 lg:hidden">
              <Logo size={40} />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              建立帳號
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              已經有帳號了?{' '}
              <Link
                to="/login"
                className="font-medium text-primary transition-colors cursor-pointer hover:text-primary-dark"
              >
                前往登入
              </Link>
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
              <div className="relative">
                <User
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-[38px] text-muted-foreground"
                />
                <Input
                  label="姓名"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={setField('name')}
                  error={errors.name}
                  placeholder="你的名字"
                  className="pl-11"
                />
              </div>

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
                  value={form.email}
                  onChange={setField('email')}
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
                  autoComplete="new-password"
                  required
                  value={form.password}
                  onChange={setField('password')}
                  error={errors.password}
                  helper={!errors.password ? '至少 6 個字元' : undefined}
                  placeholder="設定你的密碼"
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

              <div className="relative">
                <Lock
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-[38px] text-muted-foreground"
                />
                <Input
                  label="確認密碼"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={form.confirm}
                  onChange={setField('confirm')}
                  error={errors.confirm}
                  placeholder="再次輸入密碼"
                  className="pl-11"
                />
              </div>

              <div>
                <Checkbox
                  checked={form.agree}
                  onChange={setField('agree')}
                  aria-invalid={errors.agree ? true : undefined}
                  label={
                    <span className="text-sm text-muted-foreground">
                      我已閱讀並同意環飽的{' '}
                      <Link to="/about" className="font-medium text-primary hover:text-primary-dark">
                        服務條款與隱私政策
                      </Link>
                    </span>
                  }
                />
                {errors.agree && (
                  <p className="mt-1.5 text-sm text-danger">{errors.agree}</p>
                )}
              </div>

              <Button type="submit" fullWidth size="lg" loading={submitting}>
                建立帳號
              </Button>
            </form>

            <Link
              to="/store-login"
              className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground transition-colors cursor-pointer hover:text-primary"
            >
              <Store size={16} aria-hidden="true" />
              我是商家,前往商家註冊
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </Container>
    </div>
  )
}
