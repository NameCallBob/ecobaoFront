import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * 路由變更時捲動回頁面頂端。
 * 尊重 prefers-reduced-motion:偏好減少動態者直接跳轉,否則平滑捲動。
 * 放在 Layout 內、<Outlet /> 之上即可(不渲染任何 DOM)。
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'auto' : 'smooth' })
  }, [pathname])

  return null
}
