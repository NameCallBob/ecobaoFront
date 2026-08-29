import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useEffect } from 'react'
import { CartProvider, useCart, computeDiscount } from './CartContext'

// ---- computeDiscount:純函式,購物車金額的核心邏輯 ----

describe('computeDiscount', () => {
  it('沒有折價券時不折抵', () => {
    expect(computeDiscount(null, 500)).toBe(0)
    expect(computeDiscount('', 500)).toBe(0)
  })

  it('無效代碼不折抵', () => {
    expect(computeDiscount('NOPE', 500)).toBe(0)
  })

  it('percent 型:ECO10 全單 9 折', () => {
    expect(computeDiscount('ECO10', 500)).toBe(50)
    expect(computeDiscount('ECO10', 155)).toBe(16) // 15.5 → 四捨五入
  })

  it('未達門檻時不折抵', () => {
    expect(computeDiscount('SAVE20', 199)).toBe(0) // minSubtotal 200
    expect(computeDiscount('ECO50', 149)).toBe(0) // minSubtotal 150
  })

  it('達到門檻即生效', () => {
    expect(computeDiscount('SAVE20', 200)).toBe(40)
    expect(computeDiscount('ECO50', 150)).toBe(50)
  })

  it('maxDiscount 會封頂', () => {
    // SAVE20 為 8 折但最高折 80:1000 * 0.2 = 200 → 封頂 80
    expect(computeDiscount('SAVE20', 1000)).toBe(80)
  })

  it('折抵金額永遠不超過小計', () => {
    // ECO50 固定折 50,小計 150 剛好達門檻
    expect(computeDiscount('ECO50', 150)).toBeLessThanOrEqual(150)
    expect(computeDiscount('ECO10', 1)).toBe(0)
  })
})

// ---- CartProvider:透過測試元件驅動真實的 hook ----

let cart // 每次 render 由 Probe 寫入,供測試操作

function Probe() {
  const c = useCart()
  useEffect(() => {
    cart = c
  })
  cart = c
  return (
    <div>
      <span data-testid="count">{c.count}</span>
      <span data-testid="subtotal">{c.subtotal}</span>
      <span data-testid="discount">{c.discount}</span>
      <span data-testid="total">{c.total}</span>
    </div>
  )
}

function renderCart() {
  return render(
    <CartProvider>
      <Probe />
    </CartProvider>,
  )
}

const bread = { id: 'p-cg-1', storeId: 'chenguang', name: '麵包驚喜福袋', price: 129 }
const bento = { id: 'p-ag-1', storeId: 'agu', name: '惜食排骨便當', price: 55 }

const read = (id) => Number(screen.getByTestId(id).textContent)

describe('CartProvider', () => {
  it('初始為空車', () => {
    renderCart()
    expect(read('count')).toBe(0)
    expect(read('subtotal')).toBe(0)
    expect(read('total')).toBe(0)
  })

  it('add 會累加數量與小計', () => {
    renderCart()
    act(() => cart.add(bread, 2))
    act(() => cart.add(bento, 1))

    expect(read('count')).toBe(3)
    expect(read('subtotal')).toBe(129 * 2 + 55)
  })

  it('重複 add 同一商品是合併數量,不是新增一列', () => {
    renderCart()
    act(() => cart.add(bread, 1))
    act(() => cart.add(bread, 2))

    expect(cart.items).toHaveLength(1)
    expect(cart.items[0].qty).toBe(3)
    expect(read('count')).toBe(3)
  })

  it('qty <= 0 或沒有商品時 add 不做事', () => {
    renderCart()
    act(() => cart.add(bread, 0))
    act(() => cart.add(null, 1))
    expect(cart.items).toHaveLength(0)
  })

  it('updateQty 改數量,設為 0 等同移除該列', () => {
    renderCart()
    act(() => cart.add(bread, 3))
    act(() => cart.updateQty(bread.id, 5))
    expect(read('count')).toBe(5)

    act(() => cart.updateQty(bread.id, 0))
    expect(cart.items).toHaveLength(0)
    expect(read('count')).toBe(0)
  })

  it('remove 只移除指定商品', () => {
    renderCart()
    act(() => cart.add(bread, 1))
    act(() => cart.add(bento, 1))
    act(() => cart.remove(bread.id))

    expect(cart.items.map((i) => i.productId)).toEqual([bento.id])
  })

  it('setCoupon 會 trim + 轉大寫,並反映在 discount / total', () => {
    renderCart()
    act(() => cart.add(bread, 2)) // 258
    act(() => cart.setCoupon('  save20 '))

    expect(cart.coupon).toBe('SAVE20')
    expect(cart.couponInfo.label).toContain('8 折')
    expect(read('discount')).toBe(52) // 258 * 0.2 = 51.6 → 52,未達 80 上限
    expect(read('total')).toBe(258 - 52)
  })

  it('小計變動後折抵會重新計算(掉到門檻以下即失效)', () => {
    renderCart()
    act(() => cart.add(bread, 2)) // 258,達 SAVE20 門檻
    act(() => cart.setCoupon('SAVE20'))
    expect(read('discount')).toBe(52)

    act(() => cart.updateQty(bread.id, 1)) // 129,低於門檻 200
    expect(read('discount')).toBe(0)
    expect(read('total')).toBe(129)
  })

  it('total 永遠不會是負數', () => {
    renderCart()
    act(() => cart.add({ ...bread, price: 150 }, 1))
    act(() => cart.setCoupon('ECO50')) // 滿 150 折 50
    expect(read('total')).toBe(100)
    expect(read('total')).toBeGreaterThanOrEqual(0)
  })

  it('clear 同時清空商品與折價券', () => {
    renderCart()
    act(() => cart.add(bread, 2))
    act(() => cart.setCoupon('SAVE20'))
    act(() => cart.clear())

    expect(cart.items).toEqual([])
    expect(cart.coupon).toBeNull()
    expect(read('total')).toBe(0)
  })

  it('購物車會持久化到 localStorage,重新掛載後還原', () => {
    const { unmount } = renderCart()
    act(() => cart.add(bread, 2))
    act(() => cart.setCoupon('SAVE20'))

    const raw = JSON.parse(window.localStorage.getItem('ecobao_cart'))
    expect(raw.items).toHaveLength(1)
    expect(raw.coupon).toBe('SAVE20')

    unmount()
    renderCart()
    expect(read('count')).toBe(2)
    expect(cart.coupon).toBe('SAVE20')
  })

  it('localStorage 內容毀損時退回空車而不是整頁崩潰', () => {
    window.localStorage.setItem('ecobao_cart', '{ this is not json')
    expect(() => renderCart()).not.toThrow()
    expect(read('count')).toBe(0)
  })

  it('useCart 在 Provider 之外使用會明確報錯', () => {
    // 攔掉 React 對 error boundary 的 console 噪音
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow(/CartProvider/)
    spy.mockRestore()
  })
})
