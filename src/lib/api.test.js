import { describe, it, expect } from 'vitest'
import {
  getCategories,
  getStores,
  getStore,
  getProducts,
  getProduct,
  getFeaturedProducts,
  getActivities,
  getActivity,
  getFAQ,
  getReviews,
  applyCoupon,
  getCoupons,
  placeOrder,
  getUserOrders,
  getOrder,
  getImpactStats,
} from './api'
import { stores, products } from '@/data/stores'

describe('getStores — 篩選', () => {
  it('category 會同時比對主分類與 categories 陣列', async () => {
    const list = await getStores({ category: 'dessert' })
    expect(list.length).toBeGreaterThan(0)
    for (const s of list) {
      expect(s.category === 'dessert' || (s.categories || []).includes('dessert')).toBe(true)
    }
    // 晨光麵包坊主分類是 bakery,但 categories 含 dessert,必須被撈到
    expect(list.map((s) => s.id)).toContain('chenguang')
  })

  it('category = "all" 等同不篩選', async () => {
    const all = await getStores({ category: 'all' })
    expect(all).toHaveLength(stores.length)
  })

  it('search 不分大小寫,且比對名稱 / 簡介 / 區域 / 標籤', async () => {
    const byName = await getStores({ search: '晨光' })
    expect(byName.map((s) => s.id)).toContain('chenguang')

    const byArea = await getStores({ search: '苓雅' })
    expect(byArea.map((s) => s.id)).toContain('chenguang')

    const byTag = await getStores({ search: '驚喜福袋' })
    expect(byTag.length).toBeGreaterThan(0)
  })

  it('查無資料時回傳空陣列而非 null', async () => {
    const none = await getStores({ search: '這家店不存在zzz' })
    expect(none).toEqual([])
  })
})

describe('getStores — 排序與 limit', () => {
  it('sort=rating 由高到低', async () => {
    const list = await getStores({ sort: 'rating' })
    const ratings = list.map((s) => s.rating)
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a))
  })

  it('sort=distance 由近到遠', async () => {
    const list = await getStores({ sort: 'distance' })
    const d = list.map((s) => s.distanceKm)
    expect(d).toEqual([...d].sort((a, b) => a - b))
  })

  it('sort=discount 把折扣最深的店家排在最前面', async () => {
    const list = await getStores({ sort: 'discount' })
    const best = (id) =>
      products
        .filter((p) => p.storeId === id)
        .reduce((m, p) => Math.max(m, p.originalPrice > p.price ? 1 - p.price / p.originalPrice : 0), 0)
    const scores = list.map((s) => best(s.id))
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })

  it('limit 只截斷結果數量,不影響排序', async () => {
    const full = await getStores({ sort: 'rating' })
    const limited = await getStores({ sort: 'rating', limit: 3 })
    expect(limited).toHaveLength(3)
    expect(limited.map((s) => s.id)).toEqual(full.slice(0, 3).map((s) => s.id))
  })
})

describe('回傳值為深拷貝', () => {
  it('呼叫端 mutate 結果不會污染 seed', async () => {
    const first = await getStores()
    const targetId = first[0].id
    first[0].name = '__被竄改__'
    const second = await getStores()
    expect(second.find((s) => s.id === targetId).name).not.toBe('__被竄改__')
  })
})

describe('getStore / getProduct — 查無資料回傳 null', () => {
  it('getStore 找得到既有店家', async () => {
    const s = await getStore('chenguang')
    expect(s).toMatchObject({ id: 'chenguang', name: '晨光麵包坊' })
  })

  it('getStore 查無時回傳 null', async () => {
    expect(await getStore('nope')).toBeNull()
  })

  it('getProduct 會附掛所屬店家的精簡資訊', async () => {
    const p = await getProduct('p-cg-1')
    expect(p.id).toBe('p-cg-1')
    expect(p.store).toEqual({
      id: 'chenguang',
      name: '晨光麵包坊',
      area: expect.any(String),
      rating: expect.any(Number),
      image: expect.any(String),
    })
  })

  it('getProduct 查無時回傳 null', async () => {
    expect(await getProduct('p-nope')).toBeNull()
  })
})

describe('getProducts', () => {
  it('storeId 只回傳該店商品', async () => {
    const list = await getProducts({ storeId: 'agu' })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((p) => p.storeId === 'agu')).toBe(true)
  })

  it('onlySurprise 只回傳驚喜福袋', async () => {
    const list = await getProducts({ onlySurprise: true })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((p) => p.surprise === true)).toBe(true)
  })

  it('search 同時比對品名與描述', async () => {
    const list = await getProducts({ search: '福袋' })
    expect(list.length).toBeGreaterThan(0)
    expect(
      list.every((p) => p.name.includes('福袋') || (p.description || '').includes('福袋')),
    ).toBe(true)
  })

  it('多條件可疊加', async () => {
    const list = await getProducts({ storeId: 'chenguang', category: 'bakery' })
    expect(list.every((p) => p.storeId === 'chenguang' && p.category === 'bakery')).toBe(true)
  })
})

describe('getFeaturedProducts', () => {
  it('最多 8 筆、皆有庫存、依折扣由深到淺,且不外洩內部 _discount 欄位', async () => {
    const list = await getFeaturedProducts()
    expect(list.length).toBeGreaterThan(0)
    expect(list.length).toBeLessThanOrEqual(8)
    expect(list.every((p) => p.stockLeft > 0)).toBe(true)
    expect(list.every((p) => !('_discount' in p))).toBe(true)

    const ratio = list.map((p) => 1 - p.price / p.originalPrice)
    expect(ratio).toEqual([...ratio].sort((a, b) => b - a))
  })
})

describe('applyCoupon', () => {
  it('空代碼給明確提示', async () => {
    const r = await applyCoupon('', 500)
    expect(r).toMatchObject({ valid: false, discount: 0 })
    expect(r.message).toContain('請輸入')
  })

  it('無效代碼不折抵', async () => {
    const r = await applyCoupon('NOTREAL', 500)
    expect(r).toMatchObject({ valid: false, discount: 0, message: '折價券代碼無效' })
  })

  it('代碼不分大小寫、忽略前後空白', async () => {
    const r = await applyCoupon('  welcome50  ', 500)
    expect(r.valid).toBe(true)
    expect(r.coupon.code).toBe('WELCOME50')
  })

  it('未達最低消費時擋下並說明門檻', async () => {
    const r = await applyCoupon('WELCOME50', 199) // minSpend 200
    expect(r.valid).toBe(false)
    expect(r.discount).toBe(0)
    expect(r.message).toContain('200')
  })

  it('flat 型折固定金額', async () => {
    const r = await applyCoupon('WELCOME50', 200)
    expect(r).toMatchObject({ valid: true, discount: 50 })
  })

  it('percent 型依小計計算並四捨五入', async () => {
    const r = await applyCoupon('ECO10', 155) // 10% of 155 = 15.5 → 16
    expect(r).toMatchObject({ valid: true, discount: 16 })
  })

  it('折抵金額永遠不超過小計', async () => {
    const r = await applyCoupon('GREEN100', 500) // 滿 500 折 100
    expect(r.discount).toBeLessThanOrEqual(500)
    expect(r.discount).toBe(100)
  })

  it('getCoupons 回傳的每組代碼都能被 applyCoupon 認得', async () => {
    const list = await getCoupons()
    expect(list.length).toBeGreaterThan(0)
    for (const c of list) {
      const r = await applyCoupon(c.code, Math.max(c.minSpend, 1))
      expect(r.valid).toBe(true)
    }
  })
})

describe('訂單流程', () => {
  it('placeOrder 產生訂單編號與取貨碼,並可由 getUserOrders / getOrder 讀回', async () => {
    const order = await placeOrder({
      items: [{ productId: 'p-cg-1', name: '麵包驚喜福袋', price: 129, qty: 2 }],
      total: 258,
      pickup: { date: '2024-07-21', window: '18:00–20:00' },
    })

    expect(order.id).toMatch(/^EB\d{6}$/)
    expect(order.pickupCode).toMatch(/^\d{4}$/)
    expect(order.status).toBe('待取貨')
    expect(order.total).toBe(258)
    expect(order.items).toHaveLength(1)
    expect(Date.parse(order.createdAt)).not.toBeNaN()

    const all = await getUserOrders()
    expect(all.map((o) => o.id)).toContain(order.id)

    const fetched = await getOrder(order.id)
    expect(fetched).toMatchObject({ id: order.id, total: 258 })
  })

  it('最新的訂單排在最前面', async () => {
    const a = await placeOrder({ items: [], total: 100 })
    const b = await placeOrder({ items: [], total: 200 })
    const list = await getUserOrders()
    expect(list[0].id).toBe(b.id)
    expect(list[1].id).toBe(a.id)
  })

  it('沒有訂單時 getUserOrders 回傳空陣列、getOrder 回傳 null', async () => {
    expect(await getUserOrders()).toEqual([])
    expect(await getOrder('EB000000')).toBeNull()
  })

  it('缺參數呼叫 placeOrder 有安全預設值', async () => {
    const order = await placeOrder()
    expect(order.items).toEqual([])
    expect(order.total).toBe(0)
  })
})

describe('getReviews', () => {
  it('同一店家兩次取得結果完全相同(deterministic)', async () => {
    const a = await getReviews('chenguang')
    const b = await getReviews('chenguang')
    expect(a).toEqual(b)
  })

  it('產生 4–6 則、星等落在 4–5,並依日期新到舊排序', async () => {
    const list = await getReviews('chenguang')
    expect(list.length).toBeGreaterThanOrEqual(4)
    expect(list.length).toBeLessThanOrEqual(6)
    for (const r of list) {
      expect(r.rating).toBeGreaterThanOrEqual(4)
      expect(r.rating).toBeLessThanOrEqual(5)
      expect(r.author).toBeTruthy()
      expect(r.text).toBeTruthy()
    }
    const dates = list.map((r) => Date.parse(r.date))
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  it('不存在的店家回傳空陣列', async () => {
    expect(await getReviews('nope')).toEqual([])
  })
})

describe('getImpactStats', () => {
  it('由 stores 的 ecoSavedMeals 推算,數字彼此自洽', async () => {
    const s = await getImpactStats()
    const savedMeals = stores.reduce((sum, st) => sum + (st.ecoSavedMeals || 0), 0)

    expect(s.savedMeals).toBe(savedMeals)
    expect(s.storeCount).toBe(stores.length)
    expect(s.co2PerMealKg).toBe(2.5)
    expect(s.co2SavedKg).toBe(Math.round(savedMeals * 2.5))
    expect(s.co2SavedTons).toBeCloseTo(s.co2SavedKg / 1000, 1)
    expect(s.memberCount).toBeGreaterThan(savedMeals / 1.6)
  })
})

describe('其他查詢', () => {
  it('getCategories 回傳非空清單', async () => {
    const list = await getCategories()
    expect(Array.isArray(list)).toBe(true)
    expect(list.length).toBeGreaterThan(0)
  })

  it('getActivities / getActivity 一致', async () => {
    const list = await getActivities()
    expect(list.length).toBeGreaterThan(0)
    const one = await getActivity(list[0].id)
    expect(one).toMatchObject({ id: list[0].id })
    expect(await getActivity('nope')).toBeNull()
  })

  it('getFAQ 分成 consumer / store 兩組', async () => {
    const faq = await getFAQ()
    expect(faq.consumer.length).toBeGreaterThan(0)
    expect(faq.store.length).toBeGreaterThan(0)
  })
})
