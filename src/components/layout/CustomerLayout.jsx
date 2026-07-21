import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import ScrollToTop from './ScrollToTop'

/**
 * 消費者端版面框架:Navbar(sticky)+ 主內容 + Footer。
 * 路由變更時自動捲回頂端。作為 react-router 的 layout route,
 * 子路由畫面由 <Outlet /> 呈現。
 */
export default function CustomerLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
