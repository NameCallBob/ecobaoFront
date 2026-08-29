// ProductCard 是消費者端最核心的 UI:價格 / 折數 / 庫存 / 加入購物車
// 都在這裡收斂,所以用真實的 CartProvider 做整合測試。
import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ProductCard from './ProductCard'
import { CartProvider, useCart } from '@/context/CartContext'

let cart

function CartSpy() {
  cart = useCart()
  return null
}

function renderCard(product, props = {}) {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CartProvider>
        <CartSpy />
        <ProductCard product={product} {...props} />
      </CartProvider>
    </MemoryRouter>,
  )
}

const base = {
  id: 'p-cg-1',
  storeId: 'chenguang',
  name: '麵包驚喜福袋',
  category: 'bakery',
  description: '隨機搭配 4–6 款當日歐式麵包。',
  originalPrice: 320,
  price: 129,
  totalStock: 12,
  stockLeft: 8,
  image: 'https://example.test/bread.jpg',
  allergens: ['gluten'],
  pickupWindow: { start: '18:00', end: '20:00' },
  surprise: true,
}

describe('ProductCard', () => {
  it('沒有 product 時安全地不渲染任何東西', () => {
    const { container } = renderCard(undefined)
    expect(container.querySelector('[role="button"]')).toBeNull()
  })

  it('顯示品名、優惠價、原價刪除線與折數', () => {
    renderCard(base)
    expect(screen.getByText('麵包驚喜福袋')).toBeInTheDocument()
    expect(screen.getByText('NT$129')).toBeInTheDocument()
    expect(screen.getByText('NT$320')).toBeInTheDocument()
    expect(screen.getByText('4 折')).toBeInTheDocument()
  })

  it('surprise 商品標示「驚喜福袋」', () => {
    renderCard(base)
    expect(screen.getByText('驚喜福袋')).toBeInTheDocument()
  })

  it('未提供 storeName 時由 storeId 反查店名', () => {
    renderCard(base)
    expect(screen.getByText('晨光麵包坊')).toBeInTheDocument()
  })

  it('storeName 傳入時優先使用', () => {
    renderCard(base, { storeName: '測試店家' })
    expect(screen.getByText('測試店家')).toBeInTheDocument()
  })

  it('庫存充足顯示「尚有 N 份」', () => {
    renderCard({ ...base, stockLeft: 8 })
    expect(screen.getByText(/尚有 8 份/)).toBeInTheDocument()
  })

  it('庫存少於 5 份時改為醒目的「僅剩 N 份」', () => {
    renderCard({ ...base, stockLeft: 2 })
    expect(screen.getByText(/僅剩 2 份/)).toBeInTheDocument()
  })

  it('售完時顯示已售完且「加入」按鈕停用', async () => {
    renderCard({ ...base, stockLeft: 0 })
    expect(screen.getAllByText('已售完').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /加入購物車/ })).toBeDisabled()
  })

  it('點「加入」把商品放進購物車,而且不會連帶開啟快覽 Modal', async () => {
    const user = userEvent.setup()
    renderCard(base)

    await user.click(screen.getByRole('button', { name: /將 麵包驚喜福袋 加入購物車/ }))

    expect(cart.items).toHaveLength(1)
    expect(cart.items[0]).toMatchObject({ productId: 'p-cg-1', qty: 1, price: 129 })
    expect(cart.subtotal).toBe(129)
    // Modal 不應被開啟(handleAdd 有 stopPropagation)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('售完的商品點不動,購物車保持空的', async () => {
    const user = userEvent.setup()
    renderCard({ ...base, stockLeft: 0 })

    const btn = screen.getByRole('button', { name: /加入購物車/ })
    await user.click(btn).catch(() => {}) // disabled 元素不可點
    expect(cart.items).toHaveLength(0)
  })

  it('點卡片開啟快覽 Modal,可調數量後一次加入', async () => {
    const user = userEvent.setup()
    renderCard(base)

    await user.click(screen.getByRole('button', { name: '查看 麵包驚喜福袋 詳情' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('隨機搭配 4–6 款當日歐式麵包。')).toBeInTheDocument()

    // 加號 → 數量 2,footer 金額同步為 129 × 2
    const plus = within(dialog).getByRole('button', { name: /增加|加一|\+/ })
    await user.click(plus)
    expect(within(dialog).getByText(/NT\$258/)).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: /加入購物車/ }))
    expect(cart.items[0].qty).toBe(2)
    expect(cart.subtotal).toBe(258)
  })

  it('鍵盤 Enter 也能開啟快覽(卡片可鍵盤操作)', async () => {
    const user = userEvent.setup()
    renderCard(base)

    const card = screen.getByRole('button', { name: '查看 麵包驚喜福袋 詳情' })
    card.focus()
    await user.keyboard('{Enter}')
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
  })

  it('沒有折扣時不顯示折數徽章與刪除線原價', () => {
    renderCard({ ...base, originalPrice: 129, price: 129, surprise: false })
    expect(screen.queryByText(/折$/)).toBeNull()
    expect(screen.getAllByText('NT$129')).toHaveLength(1)
  })
})
