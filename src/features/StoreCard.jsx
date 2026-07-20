import { Link } from 'react-router-dom'
import { MapPin, Navigation } from 'lucide-react'
import { cn } from '@/lib/cn'
import { categoryLabel } from '@/data/categories'
import { Card, Badge, Rating, SmartImage } from '@/components/ui'

/**
 * StoreCard — 店家卡
 * cover 圖、店名、分類 / 區域、評分、距離、標籤;整卡連往 /store/:id。
 * @param {object} store  來自 getStores / getStore
 */
export default function StoreCard({ store, className }) {
  if (!store) return null

  return (
    <Card hoverable className={cn('h-full', className)}>
      <Link
        to={`/store/${store.id}`}
        className="group flex h-full flex-col cursor-pointer focus-visible:outline-none"
        aria-label={`查看 ${store.name}`}
      >
        <div className="relative">
          <SmartImage
            src={store.cover || store.image}
            alt={`${store.name} 店面`}
            ratio="16/9"
            imgClassName="transition-transform duration-500 group-hover:scale-105"
          />
          {store.distanceKm != null && (
            <span className="tabular absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-medium text-foreground shadow-soft backdrop-blur-sm">
              <Navigation size={12} aria-hidden="true" />
              {store.distanceKm} km
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 font-serif text-lg font-semibold text-foreground">
              {store.name}
            </h3>
          </div>

          <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin size={13} aria-hidden="true" />
            <span className="truncate">
              {categoryLabel(store.category)} · {store.area}
            </span>
          </p>

          {store.intro && (
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
              {store.intro}
            </p>
          )}

          <div className="mt-3">
            <Rating value={store.rating ?? 0} count={store.reviewCount} size={15} />
          </div>

          {store.tags?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {store.tags.slice(0, 3).map((t) => (
                <Badge key={t} variant="primary" size="sm">
                  {t}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </Link>
    </Card>
  )
}

/** StoreCard 骨架 */
export function StoreCardSkeleton({ className }) {
  return (
    <Card className={cn('h-full', className)}>
      <div className="skeleton aspect-video rounded-none" aria-hidden="true" />
      <div className="flex flex-col gap-3 p-4">
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-4 w-1/3" />
      </div>
    </Card>
  )
}
