import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Sparkles, Store as StoreIcon, Minus, Plus, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { currency, discountLabel, discountPercent } from '@/lib/format'
import { useCart } from '@/context/CartContext'
import { storeById } from '@/data/stores'
import { allergenLabel } from '@/data/allergens'
import {
  Card,
  Badge,
  Button,
  Modal,
  SmartImage,
  PickupBadge,
} from '@/components/ui'

/**
 * ProductCard — 剩食商品卡
 * 顯示店名、品名、原價刪除線 + 優惠價 + 折數、取貨倒數、剩餘數量,
 * 提供加入購物車;點卡片開啟商品快覽 Modal。
 * @param {object} product  來自 getProducts / getFeaturedProducts
 * @param {string} [storeName]  可選,未提供則由 storeId 查表
 */
export default function ProductCard({ product, storeName, className }) {
  const { add } = useCart()
  const [open, setOpen] = useState(false)
  const [qty, setQty] = useState(1)

  if (!product) return null

  const store = storeById(product.storeId)
  const name = storeName ?? store?.name ?? '店家'
  const label = discountLabel(product.originalPrice, product.price)
  const percent = discountPercent(product.originalPrice, product.price)
  const soldOut = (product.stockLeft ?? 0) <= 0
  const low = !soldOut && product.stockLeft < 5

  const handleAdd = (e) => {
    e?.stopPropagation?.()
    if (soldOut) return
    add(product, 1) // Cart 內部已觸發 toast
  }

  const handleAddFromModal = () => {
    if (soldOut) return
    add(product, qty)
    setOpen(false)
    setQty(1)
  }

  const openModal = () => setOpen(true)
  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openModal()
    }
  }

  return (
    <>
      <Card
        hoverable
        role="button"
        tabIndex={0}
        aria-label={`查看 ${product.name} 詳情`}
        onClick={openModal}
        onKeyDown={onKeyDown}
        className={cn('group flex h-full flex-col cursor-pointer focus-visible:outline-none', className)}
      >
        {/* 圖片 + 徽章 */}
        <div className="relative">
          <SmartImage
            src={product.image}
            alt={product.name}
            ratio="4/3"
            imgClassName="transition-transform duration-500 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
            {product.surprise ? (
              <Badge variant="accent" size="sm" className="shadow-soft backdrop-blur-sm">
                <Sparkles size={12} aria-hidden="true" />
                驚喜福袋
              </Badge>
            ) : (
              <span />
            )}
            {label && (
              <Badge
                variant="primary"
                size="sm"
                className="bg-primary text-primary-foreground shadow-soft tabular"
              >
                {label}
              </Badge>
            )}
          </div>
          {soldOut && (
            <div className="absolute inset-0 grid place-items-center bg-forest-deep/55">
              <span className="rounded-full bg-surface/90 px-3 py-1 text-sm font-semibold text-foreground">
                已售完
              </span>
            </div>
          )}
        </div>

        {/* 內容 */}
        <div className="flex flex-1 flex-col p-4">
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <StoreIcon size={12} aria-hidden="true" />
            <span className="truncate">{name}</span>
          </p>
          <h3 className="mt-1 line-clamp-2 font-serif text-base font-semibold text-foreground">
            {product.name}
          </h3>

          <div className="mt-2">
            <PickupBadge pickupWindow={product.pickupWindow} />
          </div>

          {/* 價格 */}
          <div className="mt-3 flex items-end gap-2">
            <span className="tabular text-xl font-bold text-primary">
              {currency(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="tabular text-sm text-muted-foreground line-through">
                {currency(product.originalPrice)}
              </span>
            )}
          </div>

          {/* 剩餘數量 + 加入 */}
          <div className="mt-3 flex items-center justify-between gap-2">
            {low ? (
              <span className="tabular text-sm font-medium text-danger">
                僅剩 {product.stockLeft} 份
              </span>
            ) : soldOut ? (
              <span className="text-sm text-muted-foreground">已售完</span>
            ) : (
              <span className="text-sm text-muted-foreground">
                尚有 {product.stockLeft} 份
              </span>
            )}
            <Button
              size="sm"
              leftIcon={ShoppingBag}
              onClick={handleAdd}
              disabled={soldOut}
              aria-label={`將 ${product.name} 加入購物車`}
            >
              加入
            </Button>
          </div>
        </div>
      </Card>

      {/* 快覽 Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={product.name}
        footer={
          <>
            <div className="mr-auto flex items-baseline gap-2">
              <span className="tabular text-xl font-bold text-primary">
                {currency(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="tabular text-sm text-muted-foreground line-through">
                  {currency(product.originalPrice)}
                </span>
              )}
            </div>
            <Button
              leftIcon={ShoppingBag}
              onClick={handleAddFromModal}
              disabled={soldOut}
            >
              {soldOut ? '已售完' : `加入購物車 · ${currency(product.price * qty)}`}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-xl">
            <SmartImage src={product.image} alt={product.name} ratio="16/9" />
            {product.surprise && (
              <Badge
                variant="accent"
                size="sm"
                className="absolute left-3 top-3 shadow-soft"
              >
                <Sparkles size={12} aria-hidden="true" />
                驚喜福袋
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/store/${product.storeId}`}
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline cursor-pointer"
            >
              <StoreIcon size={14} aria-hidden="true" />
              {name}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            {percent > 0 && (
              <Badge variant="primary" size="sm" className="tabular">
                現省 {percent}%
              </Badge>
            )}
          </div>

          {product.description && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          )}

          <PickupBadge pickupWindow={product.pickupWindow} />

          {product.allergens?.length > 0 && (
            <div>
              <p className="mb-1.5 text-sm font-medium text-foreground">過敏原標示</p>
              <div className="flex flex-wrap gap-1.5">
                {product.allergens.map((a) => (
                  <Badge key={a} variant="neutral" size="sm">
                    {allergenLabel(a)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* 數量 + 剩餘 */}
          <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
            <div>
              {low ? (
                <span className="tabular text-sm font-medium text-danger">
                  僅剩 {product.stockLeft} 份
                </span>
              ) : (
                <span className="text-sm text-muted-foreground">
                  {soldOut ? '已售完' : `尚有 ${product.stockLeft} 份`}
                </span>
              )}
            </div>
            <div className="inline-flex items-center rounded-xl border border-border">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={soldOut || qty <= 1}
                aria-label="減少數量"
                className="grid h-11 w-11 place-items-center rounded-l-xl text-foreground cursor-pointer transition-colors hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <span className="tabular w-10 text-center text-sm font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() =>
                  setQty((q) => Math.min(product.stockLeft ?? 1, q + 1))
                }
                disabled={soldOut || qty >= (product.stockLeft ?? 1)}
                aria-label="增加數量"
                className="grid h-11 w-11 place-items-center rounded-r-xl text-foreground cursor-pointer transition-colors hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}

/** ProductCard 骨架 */
export function ProductCardSkeleton({ className }) {
  return (
    <Card className={cn('flex h-full flex-col', className)}>
      <div className="skeleton aspect-[4/3] rounded-none" aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-6 w-2/5" />
        <div className="mt-auto flex items-center justify-between">
          <div className="skeleton h-4 w-1/4" />
          <div className="skeleton h-9 w-20 rounded-lg" />
        </div>
      </div>
    </Card>
  )
}
