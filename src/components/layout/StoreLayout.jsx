import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutDashboard,
  Boxes,
  ClipboardList,
  History,
  MessageSquareHeart,
  ArrowLeft,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { useAuth } from '@/context/AuthContext'
import Logo from './Logo'
import ScrollToTop from './ScrollToTop'

const NAV_LINKS = [
  { to: '/store-admin', label: '總覽', icon: LayoutDashboard, end: true },
  { to: '/store-admin/products', label: '商品管理', icon: Boxes },
  { to: '/store-admin/orders', label: '訂單', icon: ClipboardList },
  { to: '/store-admin/history', label: '歷史訂單', icon: History },
  { to: '/store-admin/feedback', label: '顧客回饋', icon: MessageSquareHeart },
]

function navItemClass({ isActive }) {
  return cn(
    'flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-primary/12 text-primary'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )
}

/** 側邊欄內容(桌機固定欄與行動抽屜共用) */
function SidebarContent({ onNavigate }) {
  const { logout } = useAuth()
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Link
          to="/store-admin"
          onClick={onNavigate}
          className="cursor-pointer"
          aria-label="環飽商家後台"
        >
          <Logo size={32} />
        </Link>
      </div>

      <div className="px-3 pb-2">
        <p className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          店家後台
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="後台導覽">
        {NAV_LINKS.map((link) => {
          const Icon = link.icon
          return (
            <NavLink key={link.to} to={link.to} end={link.end} onClick={onNavigate} className={navItemClass}>
              <Icon className="h-5 w-5" />
              {link.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto space-y-1 border-t border-border p-3">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
          回到前台
        </Link>
        <button
          type="button"
          onClick={() => {
            onNavigate?.()
            logout()
          }}
          className="flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 text-left text-sm font-medium text-danger transition-colors hover:bg-danger/10"
        >
          <LogOut className="h-5 w-5" />
          登出
        </button>
      </div>
    </div>
  )
}

/**
 * 店家後台版面:桌機固定左側邊欄,行動裝置為頂部列 + 右滑抽屜。
 * 主區以 <Outlet /> 呈現子路由,含適當 padding 與 bg-background。
 */
export default function StoreLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  return (
    <div className="min-h-dvh bg-background lg:flex">
      <ScrollToTop />

      {/* 桌機固定側邊欄 */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-border bg-surface lg:block">
        <SidebarContent />
      </aside>

      {/* 行動頂部列 */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface/80 px-4 backdrop-blur-md lg:hidden">
        <Link to="/store-admin" className="cursor-pointer" aria-label="環飽商家後台">
          <Logo size={30} />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="開啟後台選單"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
        >
          <Menu className="h-6 w-6" />
        </button>
      </header>

      {/* 行動抽屜 */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="後台選單"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 top-0 h-dvh w-[80%] max-w-xs bg-surface shadow-lift"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="關閉後台選單"
                className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
              >
                <X className="h-6 w-6" />
              </button>
              <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 主區 */}
      <div className="lg:pl-64">
        <main className="container-page py-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
