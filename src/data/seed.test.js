// Seed 資料完整性 — 純前端 demo 沒有後端可驗證資料,
// 這層測試就是這個專案的「schema / referential integrity」防線。
import { describe, it, expect } from 'vitest'
import { stores, products, storeById, productsByStore, productById } from './stores'
import { categories, categoryLabel } from './categories'
import { reviews, reviewsByStore, storeRatingSummary } from './reviews'
import { coupons, couponByCode } from './coupons'
import { activities, activityById } from './activities'
import { allergens, allergenLabel } from './allergens'

const ids = (arr) => arr.map((x) => x.id)
const unique = (arr) => new Set(arr).size === arr.length

describe('stores', () => {
  it('id 不重複', () => {
    expect(unique(ids(stores))).toBe(true)
  })

  it('每家店都有展示所需的必填欄位', () => {
    for (const s of stores) {
      expect(s.id, `store ${s.id}`).toBeTruthy()
      expect(s.name).toBeTruthy()
      expect(s.area).toBeTruthy()
      expect(s.image).toBeTruthy()
      expect(typeof s.rating).toBe('number')
      expect(typeof s.reviewCount).toBe('number')
    }
  })

  it('評分落在 0–5、評論數與惜食份數非負', () => {
    for (const s of stores) {
      expect(s.rating, `store ${s.id}`).toBeGreaterThanOrEqual(0)
      expect(s.rating).toBeLessThanOrEqual(5)
      expect(s.reviewCount).toBeGreaterThanOrEqual(0)
      expect(s.ecoSavedMeals ?? 0).toBeGreaterThanOrEqual(0)
    }
  })

  it('每家店的分類都存在於 categories', () => {
    const known = new Set(ids(categories))
    for (const s of stores) {
      for (const c of [s.category, ...(s.categories || [])]) {
        expect(known.has(c), `store ${s.id} 的分類 ${c} 不在 categories 內`).toBe(true)
      }
    }
  })

  it('storeById 查得到既有店家、查不到時為 undefined', () => {
    expect(storeById(stores[0].id)).toBe(stores[0])
    expect(storeById('nope')).toBeUndefined()
  })
})

describe('products', () => {
  it('id 不重複', () => {
    expect(unique(ids(products))).toBe(true)
  })

  it('每個商品的 storeId 都指向存在的店家(referential integrity)', () => {
    const known = new Set(ids(stores))
    for (const p of products) {
      expect(known.has(p.storeId), `product ${p.id} 的 storeId ${p.storeId} 不存在`).toBe(true)
    }
  })

  it('每家店至少有一個商品,否則店家頁會空白', () => {
    for (const s of stores) {
      expect(productsByStore(s.id).length, `store ${s.id} 沒有商品`).toBeGreaterThan(0)
    }
  })

  it('剩食價一定低於原價(這是「剩食優惠」的前提)', () => {
    for (const p of products) {
      expect(p.price, `product ${p.id}`).toBeGreaterThan(0)
      expect(p.originalPrice).toBeGreaterThan(p.price)
    }
  })

  it('庫存自洽:0 <= stockLeft <= totalStock', () => {
    for (const p of products) {
      expect(p.stockLeft, `product ${p.id}`).toBeGreaterThanOrEqual(0)
      expect(p.stockLeft).toBeLessThanOrEqual(p.totalStock)
    }
  })

  it('取貨時段格式為 HH:MM 且結束晚於開始', () => {
    for (const p of products) {
      const { start, end } = p.pickupWindow ?? {}
      expect(start, `product ${p.id}`).toMatch(/^\d{2}:\d{2}$/)
      expect(end).toMatch(/^\d{2}:\d{2}$/)
      expect(end > start, `product ${p.id} 的取貨時段 ${start}–${end} 不合理`).toBe(true)
    }
  })

  it('過敏原標記都能查到對應標籤', () => {
    const known = new Set(ids(allergens))
    for (const p of products) {
      for (const a of p.allergens || []) {
        expect(known.has(a), `product ${p.id} 的過敏原 ${a} 未定義`).toBe(true)
        expect(allergenLabel(a)).not.toBe(a) // 有翻譯,不是 fallback
      }
    }
  })

  it('至少有一個「驚喜福袋」,首頁的福袋區塊才不會空', () => {
    expect(products.some((p) => p.surprise)).toBe(true)
  })

  it('productById 可查詢', () => {
    expect(productById(products[0].id)).toBe(products[0])
    expect(productById('nope')).toBeUndefined()
  })
})

describe('categories', () => {
  it('id 不重複,且都有中文標籤', () => {
    expect(unique(ids(categories))).toBe(true)
    for (const c of categories) expect(categoryLabel(c.id)).toBeTruthy()
  })

  it('未知分類的 label 退回原字串而不是 undefined', () => {
    expect(categoryLabel('unknown-xyz')).toBe('unknown-xyz')
  })
})

describe('reviews', () => {
  it('id 不重複,storeId 都存在,rating 落在 1–5', () => {
    expect(unique(ids(reviews))).toBe(true)
    const known = new Set(ids(stores))
    for (const r of reviews) {
      expect(known.has(r.storeId), `review ${r.id} 的 storeId 不存在`).toBe(true)
      expect(r.rating).toBeGreaterThanOrEqual(1)
      expect(r.rating).toBeLessThanOrEqual(5)
      expect(Date.parse(r.date), `review ${r.id} 的日期無法解析`).not.toBeNaN()
    }
  })

  it('reviewsByStore 依日期新到舊', () => {
    const list = reviewsByStore(stores[0].id)
    const dates = list.map((r) => Date.parse(r.date))
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  it('storeRatingSummary 的平均值與分佈跟原始資料一致', () => {
    for (const s of stores) {
      const list = reviews.filter((r) => r.storeId === s.id)
      if (list.length === 0) continue
      const summary = storeRatingSummary(s.id)

      expect(summary.count).toBe(list.length)
      const expectedAvg =
        Math.round((list.reduce((a, r) => a + r.rating, 0) / list.length) * 10) / 10
      expect(summary.average).toBe(expectedAvg)

      const distTotal = Object.values(summary.distribution).reduce((a, b) => a + b, 0)
      expect(distTotal, `store ${s.id} 的分佈總數應等於評論數`).toBe(list.length)
    }
  })

  it('沒有評論的店家回傳歸零的摘要而非 NaN', () => {
    const summary = storeRatingSummary('no-such-store')
    expect(summary).toEqual({
      average: 0,
      count: 0,
      distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    })
  })
})

describe('coupons', () => {
  it('代碼不重複且為大寫', () => {
    const codes = coupons.map((c) => c.code)
    expect(unique(codes)).toBe(true)
    for (const c of codes) expect(c).toBe(c.toUpperCase())
  })

  it('type 只有 amount / percent,且 value 合理', () => {
    for (const c of coupons) {
      expect(['amount', 'percent']).toContain(c.type)
      expect(c.value).toBeGreaterThan(0)
      if (c.type === 'percent') expect(c.value).toBeLessThanOrEqual(100)
      expect(c.minSpend).toBeGreaterThanOrEqual(0)
      expect(Date.parse(c.expires), `coupon ${c.code} 的到期日無法解析`).not.toBeNaN()
    }
  })

  it('couponByCode 不分大小寫、可容忍空白', () => {
    const c = coupons[0]
    expect(couponByCode(c.code.toLowerCase())).toBe(c)
    expect(couponByCode(`  ${c.code}  `)).toBe(c)
    expect(couponByCode(null)).toBeUndefined()
    expect(couponByCode('NOPE')).toBeUndefined()
  })
})

describe('activities', () => {
  it('id 不重複,且列表頁 / 詳情頁需要的欄位都齊全', () => {
    expect(unique(ids(activities))).toBe(true)
    for (const a of activities) {
      expect(a.title, `activity ${a.id}`).toBeTruthy()
      expect(a.cover, `activity ${a.id} 缺少 cover`).toBeTruthy()
      expect(a.excerpt).toBeTruthy()
      expect(Date.parse(a.date), `activity ${a.id} 的日期無法解析`).not.toBeNaN()
      expect(Array.isArray(a.sections)).toBe(true)
      expect(a.sections.length).toBeGreaterThan(0)
      for (const sec of a.sections) {
        expect(sec.h, `activity ${a.id} 有小節缺標題`).toBeTruthy()
        expect(sec.p).toBeTruthy()
      }
    }
  })

  it('activityById 可查詢', () => {
    expect(activityById(activities[0].id)).toBe(activities[0])
    expect(activityById('nope')).toBeUndefined()
  })
})
