import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Menu,
  X,
  Sun,
  Moon,
  ShoppingBag,
  User,
  ChevronDown,
  LogOut,
  UserCircle,
  Package,
  Store,
  Home,
  UtensilsCrossed,
  CalendarHeart,
  Info,
  HelpCircle,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { useTheme } from '@/context/ThemeContext'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import Logo from './Logo'

const NAV_LINKS = [
  { to: '/', label: '首頁', icon: Home, end: true },
  { to: '/menu', label: '逛剩食', icon: UtensilsCrossed },
  { to: '/activities', label: '活動', icon: CalendarHeart },
  { to: '/about', label: '關於我們', icon: Info },
  { to: '/faq', label: '常見問題', icon: HelpCircle },
]

/* ---------- 主題切換鈕 ---------- */
function ThemeToggle({ className }) {
  const { isDark, toggleTheme } = useTheme()
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? '切換到淺色模式' : '切換到深色模式'}
      className={cn(
        'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground',
        'transition-colors hover:bg-muted hover:text-foreground focus-visible:text-foreground',
        className,
      )}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  )
}

/* ---------- 桌機會員區:未登入=登入連結 / 已登入=頭像下拉 ---------- */
function AccountMenu() {
  const { isAuthenticated, user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!isAuthenticated) {
    return (
      <Link
        to="/login"
        className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-soft transition-colors hover:bg-primary-dark"
      >
        <User className="h-4 w-4" />
        登入
      </Link>
    )
  }

  const initial = (user?.name ?? '會').trim().charAt(0)

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="會員選單"
        className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-muted"
      >
        {user?.avatar ? (
          <img
            src={user.avatar}
            alt={`${user?.name ?? '會員'} 的頭像`}
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/12 font-serif text-sm font-semibold text-primary">
            {initial}
          </span>
        )}
        <ChevronDown
          className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-lift"
          >
            <div className="border-b border-border px-3 py-2">
              <p className="truncate text-sm font-medium text-foreground">{user?.name ?? '會員'}</p>
              {user?.email && (
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              )}
            </div>
            <MenuLink to="/profile" icon={UserCircle} onClick={() => setOpen(false)}>
              會員中心
            </MenuLink>
            <MenuLink to="/orders" icon={Package} onClick={() => setOpen(false)}>
              我的訂單
            </MenuLink>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                logout()
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-danger transition-colors hover:bg-danger/10"
            >
              <LogOut className="h-4 w-4" />
              登出
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MenuLink({ to, icon: Icon, children, onClick }) {
  return (
    <Link
      to={to}
      role="menuitem"
      onClick={onClick}
      className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
    >
      <Icon className="h-4 w-4 text-muted-foreground" />
      {children}
    </Link>
  )
}

/* ---------- 購物車鈕(徽章) ---------- */
function CartButton({ className }) {
  const { count } = useCart()
  return (
    <Link
      to="/cart"
      aria-label={count > 0 ? `購物車,${count} 件商品` : '購物車'}
      className={cn(
        'relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground',
        'transition-colors hover:bg-muted hover:text-foreground',
        className,
      )}
    >
      <ShoppingBag className="h-5 w-5" />
      {count > 0 && (
        <span className="tabular absolute right-1 top-1 flex min-w-[1.1rem] items-center justify-center rounded-full bg-accent px-1 text-[0.65rem] font-semibold leading-4 text-accent-foreground">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  )
}

/* ---------- 桌機導覽連結 ---------- */
function navLinkClass({ isActive }) {
  return cn(
    'relative rounded-full px-3 py-2 text-sm font-medium transition-colors',
    'cursor-pointer hover:text-primary',
    isActive ? 'text-primary' : 'text-muted-foreground',
  )
}

/* ---------- 主元件 ---------- */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isAuthenticated, user, logout } = useAuth()

  // 抽屜開啟時鎖定背景捲動
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/80 backdrop-blur-md">
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="主要導覽">
        {/* 左:Logo */}
        <Link to="/" className="cursor-pointer" aria-label="環飽 EcoBǎo 首頁">
          <Logo size={36} />
        </Link>

        {/* 中:桌機導覽 */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} className={navLinkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* 右:功能區 */}
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <CartButton />

          {/* 桌機:會員 + 我是商家 */}
          <div className="hidden items-center gap-2 md:flex">
            <AccountMenu />
            <Link
              to="/store-login"
              className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Store className="h-4 w-4" />
              我是商家
            </Link>
          </div>

          {/* 行動:漢堡 */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="開啟選單"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted md:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </nav>

      {/* 行動抽屜 */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[60] md:hidden">
            {/* 遮罩 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            />
            {/* 面板 */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="行動選單"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 top-0 flex h-dvh w-[82%] max-w-sm flex-col bg-surface shadow-lift"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5">
                <Logo size={32} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="關閉選單"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <ul className="space-y-1">
                  {NAV_LINKS.map((link) => {
                    const Icon = link.icon
                    return (
                      <li key={link.to}>
                        <NavLink
                          to={link.to}
                          end={link.end}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              'flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl px-4 text-base font-medium transition-colors',
                              isActive
                                ? 'bg-primary/10 text-primary'
                                : 'text-foreground hover:bg-muted',
                            )
                          }
                        >
                          <Icon className="h-5 w-5" />
                          {link.label}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>

                <hr className="my-4 border-border" />

                {/* 會員區 */}
                {isAuthenticated ? (
                  <ul className="space-y-1">
                    <li className="px-4 pb-1 pt-2">
                      <p className="truncate text-sm font-medium text-foreground">
                        {user?.name ?? '會員'}
                      </p>
                      {user?.email && (
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      )}
                    </li>
                    <li>
                      <NavLink
                        to="/profile"
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl px-4 text-base text-foreground transition-colors hover:bg-muted"
                      >
                        <UserCircle className="h-5 w-5" />
                        會員中心
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/orders"
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl px-4 text-base text-foreground transition-colors hover:bg-muted"
                      >
                        <Package className="h-5 w-5" />
                        我的訂單
                      </NavLink>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false)
                          logout()
                        }}
                        className="flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-xl px-4 text-left text-base text-danger transition-colors hover:bg-danger/10"
                      >
                        <LogOut className="h-5 w-5" />
                        登出
                      </button>
                    </li>
                  </ul>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-base font-medium text-primary-foreground shadow-soft transition-colors hover:bg-primary-dark"
                  >
                    <User className="h-5 w-5" />
                    登入 / 註冊
                  </Link>
                )}
              </div>

              {/* 底部:我是商家 */}
              <div className="shrink-0 border-t border-border p-4">
                <Link
                  to="/store-login"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border px-4 text-base font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <Store className="h-5 w-5" />
                  我是商家
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  )
}
