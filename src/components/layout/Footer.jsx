import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, Clock, Instagram, Facebook } from 'lucide-react'
import Logo from './Logo'

const COLUMNS = [
  {
    title: '平台',
    links: [
      { to: '/menu', label: '逛剩食' },
      { to: '/activities', label: '最新活動' },
      { to: '/faq', label: '常見問題' },
      { to: '/cart', label: '購物車' },
    ],
  },
  {
    title: '關於',
    links: [
      { to: '/about', label: '關於我們' },
      { to: '/about#mission', label: '減碳使命' },
      { to: '/faq', label: '使用說明' },
      { to: '/login', label: '會員登入' },
    ],
  },
  {
    title: '商家',
    links: [
      { to: '/store-login', label: '商家登入' },
      { to: '/store-login', label: '成為合作店家' },
      { to: '/store-admin', label: '商家後台' },
      { to: '/faq', label: '商家問答' },
    ],
  },
]

const CONTACT = [
  { icon: MapPin, label: '地址', value: '824004 高雄市燕巢區深中路58號' },
  { icon: Phone, label: '電話', value: '0966-683-955', href: 'tel:+886966683955' },
  { icon: Mail, label: '電子信箱', value: 'c110156217@nkust.edu.tw', href: 'mailto:c110156217@nkust.edu.tw' },
  { icon: Clock, label: '營業時間', value: '一～五 09:00–18:00' },
]

export default function Footer() {
  return (
    <footer className="bg-forest text-white">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* 品牌 + 聯絡資訊 */}
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex cursor-pointer" aria-label="環飽 EcoBǎo 首頁">
              {/* 深色背景:文字改白 */}
              <Logo size={40} className="[&_.text-foreground]:text-white [&_.text-primary]:text-primary-light" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/80">
              環飽媒合店家的剩食與惜食的你,用友善價格享用美味,一起減少食物浪費。
            </p>

            <ul className="mt-6 space-y-3">
              {CONTACT.map((c) => {
                const Icon = c.icon
                return (
                  <li key={c.label} className="flex items-start gap-3 text-sm">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" aria-hidden="true" />
                    <span className="sr-only">{c.label}:</span>
                    {c.href ? (
                      <a
                        href={c.href}
                        className="cursor-pointer text-white/80 transition-colors hover:text-white"
                      >
                        {c.value}
                      </a>
                    ) : (
                      <span className="text-white/80">{c.value}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          {/* 導覽分欄 */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="font-serif text-sm font-semibold text-white">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="cursor-pointer text-sm text-white/80 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* 社群 */}
        <div className="mt-10 flex items-center gap-3 border-t border-white/10 pt-8">
          <a
            href="https://www.instagram.com"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="環飽 Instagram(另開新視窗)"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 hover:text-white"
          >
            <Instagram className="h-5 w-5" />
          </a>
          <a
            href="https://www.facebook.com"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="環飽 Facebook(另開新視窗)"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 hover:text-white"
          >
            <Facebook className="h-5 w-5" />
          </a>
        </div>
      </div>

      {/* 版權列 */}
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-center text-sm text-white/70 sm:flex-row sm:text-left">
          <p>© 2024 環飽 EcoBǎo · 一起減少食物浪費</p>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/90">
              SDGs-2 消除飢餓
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/90">
              SDGs-12 責任消費
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
