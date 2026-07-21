import { cn } from '@/lib/cn'

/**
 * 環飽 EcoBǎo 品牌標。
 * 內嵌 SVG(綠底圓角 + 白碗 + 橙/綠葉芽),呼應 public/favicon.svg。
 *
 * @param {number}  [size=40]      圖標邊長(px)
 * @param {boolean} [withText=true] 是否顯示品牌文字
 * @param {string}  [className]     外層容器附加樣式
 */
export default function Logo({ size = 40, withText = true, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="環飽 EcoBǎo 標誌"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" className="fill-primary" />
        {/* 白碗 */}
        <path
          d="M14 34c0-1.1.9-2 2-2h32a2 2 0 0 1 2 2c0 8.8-6.7 16-15.6 16.9-.3 0-.5.2-.6.5l-.9 2.3a2 2 0 0 1-1.9 1.3h-.9a2 2 0 0 1-1.9-1.3l-.9-2.3c-.1-.3-.3-.5-.6-.5C15.7 50 14 42.8 14 34Z"
          fill="#fff"
        />
        {/* 橙色葉芽 */}
        <path d="M32 30c-1-6 2.5-11 8-13.5C39.8 22 37 27 32 30Z" fill="#D97706" />
        {/* 綠色葉芽 */}
        <path d="M32 30c-2.2-4.6-7-6.8-12-6.3C22.5 28.8 27 31 32 30Z" fill="#10B981" />
        {/* 莖 */}
        <path d="M32 30V21" stroke="#047857" strokeWidth="2.4" strokeLinecap="round" />
      </svg>

      {withText && (
        <span className="font-serif font-semibold leading-none tracking-tight text-foreground">
          <span className="text-[1.15em]">環飽</span>{' '}
          <span className="text-primary">EcoBǎo</span>
        </span>
      )}
    </span>
  )
}
