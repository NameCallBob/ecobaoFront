import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  UtensilsCrossed,
  Leaf,
  CalendarDays,
  Check,
  Save,
  ShieldCheck,
  User as UserIcon,
  Salad,
  KeyRound,
} from 'lucide-react'
import {
  Button,
  Input,
  SmartImage,
  Tabs,
  TabList,
  Tab,
  TabPanel,
} from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { allergens as ALLERGENS } from '@/data/allergens'
import { categories as CATEGORIES } from '@/data/categories'
import { demoUser } from '@/data/user'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/cn'

/** 選取式 chip */
function Chip({ selected, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors',
        selected
          ? 'border-primary bg-primary text-primary-foreground shadow-soft'
          : 'border-border bg-surface text-foreground hover:bg-muted',
      )}
    >
      {selected && <Check size={15} aria-hidden="true" />}
      {children}
    </button>
  )
}

/** 統計小卡 */
function StatTile({ icon: Icon, value, unit, label, tone = 'primary' }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 text-center shadow-soft">
      <div
        className={cn(
          'mx-auto mb-2 grid h-11 w-11 place-items-center rounded-full',
          tone === 'accent' ? 'bg-accent/12 text-accent' : 'bg-primary/12 text-primary',
        )}
      >
        <Icon size={22} aria-hidden="true" />
      </div>
      <p className="tabular text-2xl font-bold text-foreground">
        {value}
        {unit && <span className="ml-0.5 text-sm font-medium text-muted-foreground">{unit}</span>}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

/** 密碼強度計算 */
function passwordScore(pw) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score // 0–4
}
const STRENGTH = [
  { label: '太弱', color: 'bg-danger', text: 'text-danger' },
  { label: '偏弱', color: 'bg-danger', text: 'text-danger' },
  { label: '普通', color: 'bg-warning', text: 'text-warning' },
  { label: '良好', color: 'bg-info', text: 'text-info' },
  { label: '很強', color: 'bg-success', text: 'text-success' },
]

export default function UserProfile() {
  const reduce = useReducedMotion()
  const { user: authUser } = useAuth()
  const { toast } = useToast()
  const user = authUser || demoUser

  const joinDate = user.memberSince || user.joinedAt

  // ---- 個人資料表單 ----
  const [profile, setProfile] = useState({
    name: user.name || '',
    phone: user.phone || '',
    email: user.email || '',
  })
  function saveProfile(e) {
    e.preventDefault()
    toast.success('個人資料已更新')
  }

  // ---- 過敏原 ----
  const [allergenSel, setAllergenSel] = useState(() => new Set(user.allergens || []))
  function toggleAllergen(id) {
    setAllergenSel((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }
  function saveAllergens() {
    toast.success(`已儲存 ${allergenSel.size} 項過敏原設定`)
  }

  // ---- 飲食偏好 ----
  const [prefSel, setPrefSel] = useState(() => new Set(user.preferences || []))
  function togglePref(id) {
    setPrefSel((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }
  function savePrefs() {
    toast.success(`已儲存 ${prefSel.size} 項飲食偏好`)
  }

  // ---- 變更密碼 ----
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwError, setPwError] = useState('')
  const score = useMemo(() => passwordScore(pw.next), [pw.next])
  const strength = STRENGTH[score]

  function changePassword(e) {
    e.preventDefault()
    if (!pw.current) return setPwError('請輸入目前的密碼')
    if (pw.next.length < 8) return setPwError('新密碼至少需要 8 個字元')
    if (pw.next !== pw.confirm) return setPwError('兩次輸入的新密碼不一致')
    setPwError('')
    setPw({ current: '', next: '', confirm: '' })
    toast.success('密碼已更新')
  }

  const savedMeals = user.savedMeals || 0
  const co2Saved = user.co2Saved || 0
  // 下一個里程碑(每 50 份)
  const milestone = Math.max(50, Math.ceil((savedMeals + 1) / 50) * 50)
  const progress = Math.min(100, Math.round((savedMeals / milestone) * 100))

  return (
    <div className="container-page py-8 lg:py-12">
      <h1 className="mb-6 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        會員中心
      </h1>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* 左:會員概況 */}
        <motion.aside
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <div className="rounded-2xl border border-border bg-surface p-6 text-center shadow-card">
            <div className="mx-auto h-24 w-24 overflow-hidden rounded-full ring-4 ring-primary/15">
              <SmartImage
                src={user.avatar}
                alt={`${user.name} 的頭像`}
                ratio="1/1"
                className="h-24 w-24 rounded-full"
              />
            </div>
            <h2 className="mt-4 font-serif text-xl font-bold text-foreground">
              {user.name}
            </h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            {joinDate && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays size={14} aria-hidden="true" />
                {formatDate(joinDate)} 加入環飽
              </p>
            )}
          </div>

          {/* 影響力數字視覺化 */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <StatTile
              icon={UtensilsCrossed}
              value={savedMeals}
              label="已拯救餐點"
              tone="primary"
            />
            <StatTile
              icon={Leaf}
              value={co2Saved}
              unit="kg"
              label="累積減碳"
              tone="accent"
            />
          </div>

          <div className="mt-4 rounded-2xl border border-border bg-surface p-4 shadow-soft">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">距離下個里程碑</span>
              <span className="tabular text-muted-foreground">
                {savedMeals} / {milestone}
              </span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={savedMeals}
              aria-valuemin={0}
              aria-valuemax={milestone}
              aria-label="拯救餐點進度"
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-primary to-primary-light"
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              再拯救 <span className="tabular font-medium text-primary">{milestone - savedMeals}</span> 份,
              即可解鎖新的惜食徽章!
            </p>
          </div>
        </motion.aside>

        {/* 右:設定 Tabs */}
        <div>
          <Tabs defaultValue="profile">
            <TabList ariaLabel="會員設定" className="mb-6 flex-wrap">
              <Tab value="profile">個人資料</Tab>
              <Tab value="allergens">過敏原</Tab>
              <Tab value="prefs">飲食偏好</Tab>
              <Tab value="password">變更密碼</Tab>
            </TabList>

            {/* 個人資料 */}
            <TabPanel value="profile">
              <form
                onSubmit={saveProfile}
                className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
              >
                <h3 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
                  <UserIcon size={18} className="text-primary" aria-hidden="true" />
                  個人資料
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="姓名"
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    autoComplete="name"
                  />
                  <Input
                    label="聯絡電話"
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                    autoComplete="tel"
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                    autoComplete="email"
                    containerClassName="sm:col-span-2"
                  />
                </div>
                <div className="mt-5 flex justify-end">
                  <Button type="submit" leftIcon={Save}>
                    儲存變更
                  </Button>
                </div>
              </form>
            </TabPanel>

            {/* 過敏原 */}
            <TabPanel value="allergens">
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
                <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
                  <ShieldCheck size={18} className="text-primary" aria-hidden="true" />
                  過敏原提醒
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  選擇你會過敏的食材,瀏覽商品時我們會為你標示提醒。
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {ALLERGENS.map((a) => (
                    <Chip
                      key={a.id}
                      selected={allergenSel.has(a.id)}
                      onClick={() => toggleAllergen(a.id)}
                    >
                      {a.label}
                    </Chip>
                  ))}
                </div>
                <div className="mt-5 flex justify-end">
                  <Button onClick={saveAllergens} leftIcon={Save}>
                    儲存過敏原
                  </Button>
                </div>
              </div>
            </TabPanel>

            {/* 飲食偏好 */}
            <TabPanel value="prefs">
              <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
                <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
                  <Salad size={18} className="text-primary" aria-hidden="true" />
                  飲食偏好
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  告訴我們你喜歡的料理類型,首頁將為你優先推薦。
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {CATEGORIES.map((c) => (
                    <Chip
                      key={c.id}
                      selected={prefSel.has(c.id)}
                      onClick={() => togglePref(c.id)}
                    >
                      {c.ft}
                    </Chip>
                  ))}
                </div>
                <div className="mt-5 flex justify-end">
                  <Button onClick={savePrefs} leftIcon={Save}>
                    儲存偏好
                  </Button>
                </div>
              </div>
            </TabPanel>

            {/* 變更密碼 */}
            <TabPanel value="password">
              <form
                onSubmit={changePassword}
                className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
              >
                <h3 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
                  <KeyRound size={18} className="text-primary" aria-hidden="true" />
                  變更密碼
                </h3>
                <div className="max-w-sm space-y-4">
                  <Input
                    label="目前密碼"
                    type="password"
                    value={pw.current}
                    onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))}
                    autoComplete="current-password"
                    helper={`demo 提示:${user.passwordHint || 'demo1234'}`}
                  />
                  <div>
                    <Input
                      label="新密碼"
                      type="password"
                      value={pw.next}
                      onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))}
                      autoComplete="new-password"
                    />
                    {pw.next && (
                      <div className="mt-2">
                        <div className="flex gap-1" aria-hidden="true">
                          {[0, 1, 2, 3].map((i) => (
                            <span
                              key={i}
                              className={cn(
                                'h-1.5 flex-1 rounded-full transition-colors',
                                i < score ? strength.color : 'bg-muted',
                              )}
                            />
                          ))}
                        </div>
                        <p className={cn('mt-1 text-xs font-medium', strength.text)}>
                          密碼強度:{strength.label}
                        </p>
                      </div>
                    )}
                  </div>
                  <Input
                    label="確認新密碼"
                    type="password"
                    value={pw.confirm}
                    onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
                    autoComplete="new-password"
                    error={pwError || undefined}
                  />
                </div>
                <div className="mt-5 flex justify-end">
                  <Button type="submit" leftIcon={ShieldCheck}>
                    更新密碼
                  </Button>
                </div>
              </form>
            </TabPanel>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
