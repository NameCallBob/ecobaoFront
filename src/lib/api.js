// ============================================================
//  EcoBao 環飽 — 純前端 Mock API 層
//  模擬非同步後端,包在既有 seed(@/data)之上,取代 axios / json-server。
//  - 每個查詢皆為 async,帶 80–260ms 隨機延遲(函式內 Math.random)。
//  - 回傳深拷貝,避免呼叫端污染 seed 記憶體。
//  - 訂單 / 使用者狀態持久化於 localStorage。
//  - coupons、user、reviews 若無對應 seed 檔,內建 demo 預設容錯。
// ============================================================

import { categories } from '@/data/categories'
import { stores, products } from '@/data/stores'
import { activities } from '@/data/activities'
import { consumerQA, storeQA } from '@/data/faq'

// ---- 內建預設資料(容錯:@/data/coupons.js、@/data/user.js 可能尚未存在)----
// 折價券:demo 幾組。type: 'flat' 折固定金額 / 'percent' 打折(value 為折扣比例)。
const DEFAULT_COUPONS = [
  { code: 'WELCOME50', type: 'flat', value: 50, minSpend: 200, label: '新朋友折 NT$50', desc: '滿 NT$200 折 NT$50' },
  { code: 'ECO10', type: 'percent', value: 10, minSpend: 150, label: '惜食 9 折', desc: '滿 NT$150 享 9 折' },
  { code: 'GREEN100', type: 'flat', value: 100, minSpend: 500, label: '揪團折 NT$100', desc: '滿 NT$500 折 NT$100' },
  { code: 'STUDENT15', type: 'percent', value: 15, minSpend: 100, label: '學生 85 折', desc: '滿 NT$100 享 85 折' },
]

// 平台會員數基準(給首頁 / 活動頁展示用,無 user seed 時的估算)
const MEMBER_BASE = 18640

// ---- 工具 ----

/** 深拷貝 — 隔絕 seed,呼叫端可安全 mutate */
function clone(value) {
  if (value == null) return value
  if (typeof structuredClone === 'function') return structuredClone(value)
  return JSON.parse(JSON.stringify(value))
}

/**
 * 模擬網路延遲。80–260ms,依 seed 參數微調(避免每次完全相同),
 * 函式內使用 Math.random(非模組頂層)。
 */
function delay(seed = 0) {
  const jitter = ((Number(seed) || 0) % 7) * 8
  const ms = 80 + Math.floor(Math.random() * 180) + jitter
  return new Promise((resolve) => setTimeout(resolve, Math.min(ms, 260)))
}

/** 安全存取 localStorage(SSR / 隱私模式容錯) */
function readStore(key, fallback) {
  try {
    const raw = typeof localStorage !== 'undefined' && localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function writeStore(key, value) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* 忽略寫入失敗 */
  }
}

const ORDERS_KEY = 'ecobao_orders'

/** 亂數訂單編號 EB + 六碼 */
function genOrderNo() {
  const n = Math.floor(Math.random() * 1_000_000)
  return 'EB' + String(n).padStart(6, '0')
}
/** 4 碼取貨碼 */
function genPickupCode() {
  return String(Math.floor(Math.random() * 10000)).padStart(4, '0')
}

/** 由字串產生穩定的整數 hash — 用於 deterministic 假評論 */
function hashStr(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0
  return Math.abs(h)
}

// ---- 分類 ----

export async function getCategories() {
  await delay(1)
  return clone(categories)
}

// ---- 店家 ----

/**
 * @param {{category?:string, search?:string, sort?:'recommended'|'distance'|'rating'|'discount', limit?:number}} [opts]
 */
export async function getStores({ category, search, sort = 'recommended', limit } = {}) {
  await delay((category?.length || 0) + (search?.length || 0))
  let list = clone(stores)

  if (category && category !== 'all') {
    list = list.filter((s) => s.category === category || (s.categories || []).includes(category))
  }
  if (search) {
    const q = search.trim().toLowerCase()
    list = list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.intro || '').toLowerCase().includes(q) ||
        (s.area || '').toLowerCase().includes(q) ||
        (s.tags || []).some((t) => t.toLowerCase().includes(q))
    )
  }

  // 每家店的最佳折扣(用於 discount 排序)
  const bestDiscount = (storeId) => {
    const ps = products.filter((p) => p.storeId === storeId)
    return ps.reduce((max, p) => {
      const d = p.originalPrice > p.price ? 1 - p.price / p.originalPrice : 0
      return Math.max(max, d)
    }, 0)
  }

  switch (sort) {
    case 'distance':
      list.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity))
      break
    case 'rating':
      list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
      break
    case 'discount':
      list.sort((a, b) => bestDiscount(b.id) - bestDiscount(a.id))
      break
    case 'recommended':
    default:
      // 綜合評分:rating 權重 + 評論數 + 環保貢獻
      list.sort(
        (a, b) =>
          (b.rating ?? 0) * 1000 + (b.reviewCount ?? 0) + (b.ecoSavedMeals ?? 0) / 100 -
          ((a.rating ?? 0) * 1000 + (a.reviewCount ?? 0) + (a.ecoSavedMeals ?? 0) / 100)
      )
      break
  }

  if (limit && limit > 0) list = list.slice(0, limit)
  return list
}

export async function getStore(id) {
  await delay((id?.length || 0))
  const store = stores.find((s) => s.id === id)
  return store ? clone(store) : null
}

// ---- 商品(剩食福袋 / 即期品)----

/**
 * @param {{storeId?:string, category?:string, search?:string, onlySurprise?:boolean}} [opts]
 */
export async function getProducts({ storeId, category, search, onlySurprise } = {}) {
  await delay((storeId?.length || 0) + (category?.length || 0))
  let list = clone(products)

  if (storeId) list = list.filter((p) => p.storeId === storeId)
  if (category && category !== 'all') list = list.filter((p) => p.category === category)
  if (onlySurprise) list = list.filter((p) => p.surprise)
  if (search) {
    const q = search.trim().toLowerCase()
    list = list.filter(
      (p) => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
    )
  }
  return list
}

export async function getProduct(id) {
  await delay((id?.length || 0))
  const product = products.find((p) => p.id === id)
  if (!product) return null
  const out = clone(product)
  // 附帶所屬店家精簡資訊,方便詳情頁使用
  const store = stores.find((s) => s.id === product.storeId)
  if (store) {
    out.store = {
      id: store.id,
      name: store.name,
      area: store.area,
      rating: store.rating,
      image: store.image,
    }
  }
  return out
}

/** 精選商品 — 折扣最深且尚有庫存者,供首頁使用 */
export async function getFeaturedProducts() {
  await delay(3)
  const list = clone(products)
    .filter((p) => (p.stockLeft ?? 0) > 0)
    .map((p) => ({
      ...p,
      _discount: p.originalPrice > p.price ? 1 - p.price / p.originalPrice : 0,
    }))
    .sort((a, b) => b._discount - a._discount)
    .slice(0, 8)
    .map(({ _discount, ...p }) => p)
  return list
}

// ---- 活動 / 永續倡議 ----

export async function getActivities() {
  await delay(2)
  return clone(activities)
}

export async function getActivity(id) {
  await delay((id?.length || 0))
  const activity = activities.find((a) => a.id === id)
  return activity ? clone(activity) : null
}

// ---- 常見問題 ----

/** @returns {Promise<{consumer:Array, store:Array}>} */
export async function getFAQ() {
  await delay(2)
  return { consumer: clone(consumerQA), store: clone(storeQA) }
}

// ---- 評論(無 seed 檔,依店家 deterministic 生成)----

const REVIEW_AUTHORS = ['小葉', '惜食者阿明', 'Green Chen', '林太太', '一日一福袋', '減碳實踐家', '愛地球的貓', '週五買家', '巷口常客', '節儉大學生']
const REVIEW_TEXTS = [
  '份量超乎預期,完全不像即期品,新鮮又划算!',
  '取貨很順利,店員親切。為地球盡一份心力的感覺很好。',
  '驚喜福袋真的很驚喜,內容豐富,CP 值爆表。',
  '第一次買剩食福袋,品質比想像中好太多,會回購。',
  '價格實惠,食物依然美味,惜食又省錢一舉兩得。',
  '包裝用心,取貨時段也很彈性,推薦給大家。',
  '東西新鮮,份量足,支持這樣的永續理念。',
  '偶爾內容會重複,但整體很滿意,持續支持。',
]

export async function getReviews(storeId) {
  await delay((storeId?.length || 0))
  const store = stores.find((s) => s.id === storeId)
  if (!store) return []
  const base = hashStr(storeId)
  const count = 4 + (base % 3) // 4–6 則
  const reviews = []
  for (let i = 0; i < count; i++) {
    const h = hashStr(storeId + i)
    const daysAgo = 1 + (h % 60)
    // 以「當日 00:00」為基準往回推,讓同一天內重複呼叫得到完全一致的
    // 時間戳(若用 new Date() 的當下毫秒,結果每次都會些微飄動,
    // 破壞 deterministic 的前提,也會讓 React key / memo 比對失準)。
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - daysAgo)
    // 評分向店家整體 rating 靠攏,4–5 星
    const rating = Math.min(5, Math.max(4, Math.round((store.rating ?? 4.5) + ((h % 3) - 1) * 0.5)))
    reviews.push({
      id: `rv-${storeId}-${i}`,
      author: REVIEW_AUTHORS[(base + i) % REVIEW_AUTHORS.length],
      rating,
      text: REVIEW_TEXTS[(h) % REVIEW_TEXTS.length],
      date: date.toISOString(),
    })
  }
  reviews.sort((a, b) => new Date(b.date) - new Date(a.date))
  return reviews
}

// ---- 折價券 ----

/**
 * @param {string} code
 * @param {number} subtotal
 * @returns {Promise<{valid:boolean, discount:number, message:string, coupon?:object}>}
 */
export async function applyCoupon(code, subtotal = 0) {
  await delay((code?.length || 0))
  const norm = String(code || '').trim().toUpperCase()
  if (!norm) return { valid: false, discount: 0, message: '請輸入折價券代碼' }

  const coupon = DEFAULT_COUPONS.find((c) => c.code === norm)
  if (!coupon) return { valid: false, discount: 0, message: '折價券代碼無效' }

  if (subtotal < coupon.minSpend) {
    return {
      valid: false,
      discount: 0,
      message: `需滿 NT$${coupon.minSpend.toLocaleString('zh-TW')} 才能使用此折價券`,
    }
  }

  let discount = 0
  if (coupon.type === 'flat') {
    discount = Math.min(coupon.value, subtotal)
  } else if (coupon.type === 'percent') {
    discount = Math.round((subtotal * coupon.value) / 100)
  }

  return {
    valid: true,
    discount,
    message: `已套用「${coupon.label}」,折抵 NT$${discount.toLocaleString('zh-TW')}`,
    coupon: clone(coupon),
  }
}

/** 取得可用折價券清單(供結帳頁展示) */
export async function getCoupons() {
  await delay(1)
  return clone(DEFAULT_COUPONS)
}

// ---- 訂單 ----

/**
 * @param {{items:Array, total:number, pickup?:object}} payload
 * @returns {Promise<object>} 建立的訂單
 */
export async function placeOrder({ items = [], total = 0, pickup = null } = {}) {
  await delay(items.length + 4)
  const order = {
    id: genOrderNo(),
    pickupCode: genPickupCode(),
    status: '待取貨',
    items: clone(items),
    total: Number(total) || 0,
    pickup: clone(pickup),
    createdAt: new Date().toISOString(),
  }
  const orders = readStore(ORDERS_KEY, [])
  orders.unshift(order)
  writeStore(ORDERS_KEY, orders)
  return clone(order)
}

export async function getUserOrders() {
  await delay(2)
  return clone(readStore(ORDERS_KEY, []))
}

export async function getOrder(id) {
  await delay((id?.length || 0))
  const orders = readStore(ORDERS_KEY, [])
  const order = orders.find((o) => o.id === id)
  return order ? clone(order) : null
}

// ---- 平台影響力統計 ----

/**
 * 由 stores 的 ecoSavedMeals 加總,推算平台整體影響力。
 * @returns {Promise<{savedMeals:number, co2SavedKg:number, co2SavedTons:number, storeCount:number, memberCount:number, co2PerMealKg:number}>}
 */
export async function getImpactStats() {
  await delay(3)
  const CO2_PER_MEAL_KG = 2.5
  const savedMeals = stores.reduce((sum, s) => sum + (s.ecoSavedMeals || 0), 0)
  const co2SavedKg = Math.round(savedMeals * CO2_PER_MEAL_KG)
  // 會員數:基準 + 依拯救餐點推估(平均每人約 1.6 份)
  const memberCount = MEMBER_BASE + Math.round(savedMeals / 1.6)
  return {
    savedMeals,
    co2SavedKg,
    co2SavedTons: Math.round((co2SavedKg / 1000) * 10) / 10,
    storeCount: stores.length,
    memberCount,
    co2PerMealKg: CO2_PER_MEAL_KG,
  }
}
