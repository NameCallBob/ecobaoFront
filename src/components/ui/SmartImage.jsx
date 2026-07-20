import { useState } from 'react'
import { cn } from '@/lib/cn'

const ratioClass = {
  '4/3': 'aspect-[4/3]',
  '16/9': 'aspect-video',
  '1/1': 'aspect-square',
  '3/2': 'aspect-[3/2]',
  '3/4': 'aspect-[3/4]',
}

/**
 * SmartImage — 穩健圖片包裝
 * lazy 載入、固定寬高比、載入前顯示 skeleton;
 * onError 退回品牌漸層佔位並顯示 alt 文字。
 * @param {string} src
 * @param {string} alt
 * @param {'4/3'|'16/9'|'1/1'|'3/2'|'3/4'} [ratio='4/3']
 */
export default function SmartImage({
  src,
  alt = '',
  ratio = '4/3',
  className,
  imgClassName,
  ...props
}) {
  const [status, setStatus] = useState('loading') // loading | loaded | error

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-muted',
        ratioClass[ratio] || ratioClass['4/3'],
        className,
      )}
      style={ratioClass[ratio] ? undefined : { aspectRatio: ratio }}
      {...props}
    >
      {status === 'loading' && (
        <div className="absolute inset-0 skeleton rounded-none" aria-hidden="true" />
      )}

      {status === 'error' || !src ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/15 to-accent/15 p-4 text-center">
          <span className="text-sm font-medium text-muted-foreground line-clamp-3">
            {alt || '圖片無法載入'}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={cn(
            'absolute inset-0 h-full w-full object-cover transition-opacity duration-500',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      )}
    </div>
  )
}
