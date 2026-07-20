import { cn } from '@/lib/cn'

/**
 * SectionHeading — 區塊標題
 * @param {React.ReactNode} [eyebrow]  小標(primary、大寫、字距)
 * @param {React.ReactNode} title      主標題(font-serif)
 * @param {React.ReactNode} [description]
 * @param {'left'|'center'} [align='left']
 */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
  ...props
}) {
  const centered = align === 'center'
  return (
    <div
      className={cn(
        'max-w-2xl',
        centered && 'mx-auto text-center',
        className,
      )}
      {...props}
    >
      {eyebrow && (
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
          {eyebrow}
        </p>
      )}
      {title && (
        <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          {title}
        </h2>
      )}
      {description && (
        <p className="mt-3 text-base text-muted-foreground">{description}</p>
      )}
    </div>
  )
}
