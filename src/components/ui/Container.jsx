import { cn } from '@/lib/cn'

/**
 * Container — .container-page 包裝
 * @param {React.ElementType} [as='div']
 */
export default function Container({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={cn('container-page', className)} {...props}>
      {children}
    </Tag>
  )
}
