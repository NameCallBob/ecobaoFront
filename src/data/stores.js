// ============================================================
//  店家與剩食商品 seed 資料 (純前端 demo)
//  剩食概念:店家將當日未售完但仍新鮮的餐點,以「即期優惠 / 驚喜福袋」
//  形式折扣出售,消費者於指定取貨時段自取,減少食物浪費。
//  圖片使用 Unsplash;若載入失敗,SmartImage 會退回品牌漸層佔位。
// ============================================================

const IMG = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`

export const stores = [
  {
    id: 'chenguang',
    name: '晨光麵包坊',
    category: 'bakery',
    categories: ['bakery', 'dessert'],
    area: '高雄 · 苓雅區',
    address: '高雄市苓雅區青年一路 128 號',
    lat: 22.6245, lng: 120.3126,
    rating: 4.8, reviewCount: 326, distanceKm: 0.8,
    intro: '每日清晨現烤的歐式麵包與吐司,堅持不添加人工香料。',
    story:
      '開店 12 年的老麵包坊,師傅每天凌晨四點揉麵。為了讓客人吃到最新鮮的口感,我們寧可少做、不願隔夜,傍晚剩下的麵包便化為「驚喜福袋」,讓惜食的你用更好的價格帶回家。',
    image: IMG('1509440159596-0249088772ff'),
    cover: IMG('1517433670267-08bbd4be890f', 1400),
    tags: ['今日特賣', '驚喜福袋'],
    ig: 'https://instagram.com', fb: 'https://facebook.com',
    phone: '07-123-4567',
    hours: '週一至週日 07:00–20:00',
    ecoSavedMeals: 4820,
  },
  {
    id: 'ichigo',
    name: '一期一會壽司',
    category: 'japanese',
    categories: ['japanese'],
    area: '高雄 · 前金區',
    address: '高雄市前金區中華三路 22 號',
    lat: 22.6301, lng: 120.2955,
    rating: 4.7, reviewCount: 218, distanceKm: 1.4,
    intro: '職人手握生魚片與壽司,選用當日直送的新鮮漁貨。',
    story:
      '生魚片講究極致新鮮,打烊前未售出的握壽司無法留到隔天。與其丟棄,我們更希望它被珍惜——閉店前一小時推出即期優惠,把職人的用心留給有緣人。',
    image: IMG('1579584425555-c3ce17fd4351'),
    cover: IMG('1580822184713-fc5400e7fe10', 1400),
    tags: ['即期優惠'],
    ig: 'https://instagram.com', fb: 'https://facebook.com',
    phone: '07-222-3344',
    hours: '週二至週日 11:30–21:00',
    ecoSavedMeals: 2960,
  },
  {
    id: 'greenhill',
    name: '綠丘沙拉吧',
    category: 'vegetarian',
    categories: ['vegetarian'],
    area: '高雄 · 鼓山區',
    address: '高雄市鼓山區美術東二路 18 號',
    lat: 22.6558, lng: 120.2876,
    rating: 4.9, reviewCount: 401, distanceKm: 2.1,
    intro: '在地小農直送的當季蔬果,現點現拌的健康沙拉與穀物碗。',
    story:
      '我們相信蔬食也能澎湃美味。每日備料以新鮮為上限,傍晚的餘量做成「蔬食福袋」,搭配當季水果與自製油醋,讓永續與健康一起被端上餐桌。',
    image: IMG('1512621776951-a57141f2eefd'),
    cover: IMG('1546069901-ba9599a7e63c', 1400),
    tags: ['今日特賣', '蔬食友善'],
    ig: 'https://instagram.com', fb: 'https://facebook.com',
    phone: '07-555-6677',
    hours: '週一至週六 10:00–20:00',
    ecoSavedMeals: 5310,
  },
  {
    id: 'agu',
    name: '阿古早味便當',
    category: 'taiwanese',
    categories: ['taiwanese', 'chinese'],
    area: '高雄 · 三民區',
    address: '高雄市三民區建工路 415 號',
    lat: 22.6489, lng: 120.3357,
    rating: 4.6, reviewCount: 512, distanceKm: 1.0,
    intro: '古早味排骨、雞腿便當,三菜一飯,份量實在。',
    story:
      '巷口的家常便當店,阿姨總說「食物不能糟蹋」。午晚餐尖峰後剩下的便當,我們以「惜食便當」半價出清,讓辛苦工作的你也能吃得飽足又安心。',
    image: IMG('1467003909585-2f8a72700288'),
    cover: IMG('1504674900247-0877df9cc836', 1400),
    tags: ['即期優惠', '半價出清'],
    ig: 'https://instagram.com', fb: 'https://facebook.com',
    phone: '07-388-9900',
    hours: '週一至週五 10:30–19:30',
    ecoSavedMeals: 7240,
  },
  {
    id: 'volcano',
    name: '火山炸雞',
    category: 'fried',
    categories: ['fried', 'fastfood'],
    area: '高雄 · 燕巢區',
    address: '高雄市燕巢區深中路 58 號',
    lat: 22.7935, lng: 120.3618,
    rating: 4.5, reviewCount: 289, distanceKm: 3.6,
    intro: '獨門香料醃製的脆皮炸雞、卡拉雞腿堡與雞塊。',
    story:
      '現炸最好吃,但油鍋熄火後總會有些備料。我們把它們組成「炸物福袋」,傍晚時段限量供應,讓酥脆的美味不被浪費,也讓學生族群多一個銅板選擇。',
    image: IMG('1626082927389-6cd097cee6a6'),
    cover: IMG('1513639776629-7b61b0ac49cb', 1400),
    tags: ['驚喜福袋', '學生優惠'],
    ig: 'https://instagram.com', fb: 'https://facebook.com',
    phone: '07-615-2233',
    hours: '週一至週日 11:00–22:00',
    ecoSavedMeals: 3480,
  },
  {
    id: 'zhenyan',
    name: '珍研茶事',
    category: 'drinks',
    categories: ['drinks'],
    area: '高雄 · 新興區',
    address: '高雄市新興區中山一路 66 號',
    lat: 22.6273, lng: 120.3021,
    rating: 4.7, reviewCount: 634, distanceKm: 0.5,
    intro: '每日現煮茶湯與手炒黑糖,鮮奶茶與水果茶是招牌。',
    story:
      '茶湯與現切水果都有賞味期限。每日打烊前,我們將備好的鮮奶、水果與珍珠做成「飲品福袋」優惠出清,一杯手搖也能為地球降溫一點點。',
    image: IMG('1558857563-b371033873b8'),
    cover: IMG('1556679343-c7306c1976bc', 1400),
    tags: ['即期優惠'],
    ig: 'https://instagram.com', fb: 'https://facebook.com',
    phone: '07-241-5566',
    hours: '週一至週日 10:30–22:30',
    ecoSavedMeals: 6180,
  },
  {
    id: 'maple',
    name: '楓糖鬆餅屋',
    category: 'dessert',
    categories: ['dessert', 'american'],
    area: '高雄 · 左營區',
    address: '高雄市左營區博愛二路 200 號',
    lat: 22.6702, lng: 120.3013,
    rating: 4.8, reviewCount: 175, distanceKm: 2.8,
    intro: '比利時列日鬆餅、舒芙蕾與手沖咖啡的午後小店。',
    story:
      '手工麵糊當日現做,無法過夜。閉店前的鬆餅與甜點化身「甜點福袋」,配上一杯咖啡,把午後的小確幸用惜食的方式延續下去。',
    image: IMG('1562376552-0d160a2f238d'),
    cover: IMG('1464195244916-405fa0a82545', 1400),
    tags: ['驚喜福袋'],
    ig: 'https://instagram.com', fb: 'https://facebook.com',
    phone: '07-581-7788',
    hours: '週三至週日 11:00–19:00',
    ecoSavedMeals: 1920,
  },
  {
    id: 'chuanyue',
    name: '川嶽小廚',
    category: 'chinese',
    categories: ['chinese'],
    area: '高雄 · 鳳山區',
    address: '高雄市鳳山區五甲二路 312 號',
    lat: 22.6112, lng: 120.3489,
    rating: 4.6, reviewCount: 358, distanceKm: 4.2,
    intro: '道地川味熱炒、麻婆豆腐與手工水餃。',
    story:
      '熱炒講究鑊氣現做,備好的水餃與滷味卻常有餘量。我們把它們集結成「家常福袋」,晚間限量優惠,讓一桌好菜不被辜負。',
    image: IMG('1563245372-f21724e3856d'),
    cover: IMG('1552566626-52f8b828add9', 1400),
    tags: ['即期優惠', '晚間限定'],
    ig: 'https://instagram.com', fb: 'https://facebook.com',
    phone: '07-777-1122',
    hours: '週一至週日 11:00–21:30',
    ecoSavedMeals: 4050,
  },
]

// ---- 商品 (剩食福袋 / 即期品) ----
// price = 剩食優惠價;originalPrice = 原價
export const products = [
  // 晨光麵包坊
  { id: 'p-cg-1', storeId: 'chenguang', name: '麵包驚喜福袋', category: 'bakery', description: '隨機搭配 4–6 款當日歐式麵包與吐司,價值超過 NT$300。', originalPrice: 320, price: 129, totalStock: 12, stockLeft: 4, image: IMG('1509440159596-0249088772ff'), allergens: ['gluten', 'milk', 'eggs'], pickupWindow: { start: '18:00', end: '20:00' }, surprise: true },
  { id: 'p-cg-2', storeId: 'chenguang', name: '奶油可頌 ×3', category: 'bakery', description: '法式千層奶油可頌三入,外酥內軟。', originalPrice: 165, price: 89, totalStock: 20, stockLeft: 9, image: IMG('1555507036-ab1f4038808a'), allergens: ['gluten', 'milk', 'eggs'], pickupWindow: { start: '17:00', end: '20:00' }, surprise: false },
  { id: 'p-cg-3', storeId: 'chenguang', name: '生吐司一條', category: 'bakery', description: '日式湯種生吐司,濕潤綿密,當日現烤。', originalPrice: 120, price: 69, totalStock: 15, stockLeft: 6, image: IMG('1608198093002-ad4e005484ec'), allergens: ['gluten', 'milk'], pickupWindow: { start: '18:30', end: '20:00' }, surprise: false },

  // 一期一會壽司
  { id: 'p-ic-1', storeId: 'ichigo', name: '綜合握壽司福袋', category: 'japanese', description: '職人握壽司 10 貫,含鮭魚、鮪魚、玉子等,閉店前限量。', originalPrice: 380, price: 199, totalStock: 8, stockLeft: 2, image: IMG('1579584425555-c3ce17fd4351'), allergens: ['fish', 'crustaceans', 'soy', 'eggs'], pickupWindow: { start: '20:00', end: '21:00' }, surprise: false },
  { id: 'p-ic-2', storeId: 'ichigo', name: '鮭魚親子丼', category: 'japanese', description: '生鮭魚與鮭魚卵蓋飯,新鮮直送。', originalPrice: 260, price: 149, totalStock: 6, stockLeft: 3, image: IMG('1580822184713-fc5400e7fe10'), allergens: ['fish', 'soy'], pickupWindow: { start: '20:00', end: '21:00' }, surprise: false },

  // 綠丘沙拉吧
  { id: 'p-gh-1', storeId: 'greenhill', name: '蔬食穀物福袋', category: 'vegetarian', description: '當季蔬果穀物碗 + 手作濃湯,滿滿一份,蔬食友善。', originalPrice: 290, price: 139, totalStock: 14, stockLeft: 7, image: IMG('1512621776951-a57141f2eefd'), allergens: ['sesame', 'soy'], pickupWindow: { start: '18:00', end: '20:00' }, surprise: true },
  { id: 'p-gh-2', storeId: 'greenhill', name: '酪梨雞胸沙拉', category: 'vegetarian', description: '舒肥雞胸、酪梨與綜合生菜,附油醋醬。', originalPrice: 220, price: 129, totalStock: 10, stockLeft: 5, image: IMG('1546069901-ba9599a7e63c'), allergens: ['milk'], pickupWindow: { start: '17:30', end: '19:30' }, surprise: false },
  { id: 'p-gh-3', storeId: 'greenhill', name: '當季水果盒', category: 'vegetarian', description: '每日現切當季水果,清爽無負擔。', originalPrice: 150, price: 79, totalStock: 18, stockLeft: 11, image: IMG('1610832958506-aa56368176cf'), allergens: ['mango'], pickupWindow: { start: '16:00', end: '20:00' }, surprise: false },

  // 阿古早味便當
  { id: 'p-ag-1', storeId: 'agu', name: '惜食排骨便當', category: 'taiwanese', description: '招牌炸排骨 + 三樣配菜 + 白飯,份量十足。', originalPrice: 100, price: 55, totalStock: 25, stockLeft: 8, image: IMG('1467003909585-2f8a72700288'), allergens: ['gluten', 'soy', 'eggs'], pickupWindow: { start: '13:30', end: '14:30' }, surprise: false },
  { id: 'p-ag-2', storeId: 'agu', name: '惜食雞腿便當', category: 'taiwanese', description: '滷雞腿 + 三樣配菜 + 白飯。', originalPrice: 110, price: 60, totalStock: 20, stockLeft: 3, image: IMG('1569058242567-93de6f36f8e7'), allergens: ['soy', 'gluten'], pickupWindow: { start: '18:30', end: '19:30' }, surprise: false },
  { id: 'p-ag-3', storeId: 'agu', name: '古早味便當福袋', category: 'taiwanese', description: '隨機主菜便當 ×2,適合小家庭,超值分享。', originalPrice: 200, price: 99, totalStock: 12, stockLeft: 6, image: IMG('1504674900247-0877df9cc836'), allergens: ['soy', 'gluten', 'eggs'], pickupWindow: { start: '18:30', end: '19:30' }, surprise: true },

  // 火山炸雞
  { id: 'p-vc-1', storeId: 'volcano', name: '炸物驚喜福袋', category: 'fried', description: '脆皮炸雞、雞塊、薯條隨機組合,份量爆滿。', originalPrice: 280, price: 119, totalStock: 16, stockLeft: 5, image: IMG('1626082927389-6cd097cee6a6'), allergens: ['gluten', 'eggs', 'milk'], pickupWindow: { start: '20:30', end: '22:00' }, surprise: true },
  { id: 'p-vc-2', storeId: 'volcano', name: '卡拉雞腿堡', category: 'fried', description: '厚實去骨雞腿排堡,酥脆多汁。', originalPrice: 90, price: 55, totalStock: 18, stockLeft: 7, image: IMG('1568901346375-23c9450c58cd'), allergens: ['gluten', 'eggs'], pickupWindow: { start: '20:30', end: '22:00' }, surprise: false },
  { id: 'p-vc-3', storeId: 'volcano', name: '黃金雞塊 ×10', category: 'fried', description: '外酥內嫩雞塊十塊,附兩款沾醬。', originalPrice: 120, price: 69, totalStock: 22, stockLeft: 10, image: IMG('1541592106381-b31e9677c0e5'), allergens: ['gluten'], pickupWindow: { start: '20:00', end: '22:00' }, surprise: false },

  // 珍研茶事
  { id: 'p-zy-1', storeId: 'zhenyan', name: '飲品福袋 (2 杯)', category: 'drinks', description: '隨機招牌手搖兩杯,鮮奶茶 / 水果茶擇一組合。', originalPrice: 130, price: 69, totalStock: 20, stockLeft: 9, image: IMG('1558857563-b371033873b8'), allergens: ['milk'], pickupWindow: { start: '21:00', end: '22:30' }, surprise: true },
  { id: 'p-zy-2', storeId: 'zhenyan', name: '黑糖珍珠鮮奶', category: 'drinks', description: '手炒黑糖 + 蒸煮珍珠 + 純鮮奶。', originalPrice: 75, price: 49, totalStock: 15, stockLeft: 4, image: IMG('1585032226651-759b368d7246'), allergens: ['milk'], pickupWindow: { start: '21:00', end: '22:30' }, surprise: false },

  // 楓糖鬆餅屋
  { id: 'p-mp-1', storeId: 'maple', name: '甜點驚喜福袋', category: 'dessert', description: '列日鬆餅、舒芙蕾與小點隨機組合,午後小確幸。', originalPrice: 260, price: 129, totalStock: 10, stockLeft: 3, image: IMG('1562376552-0d160a2f238d'), allergens: ['gluten', 'milk', 'eggs'], pickupWindow: { start: '17:30', end: '19:00' }, surprise: true },
  { id: 'p-mp-2', storeId: 'maple', name: '草莓舒芙蕾鬆餅', category: 'dessert', description: '澎鬆舒芙蕾佐季節草莓與鮮奶油。', originalPrice: 180, price: 99, totalStock: 8, stockLeft: 5, image: IMG('1567620905732-2d1ec7ab7445'), allergens: ['gluten', 'milk', 'eggs'], pickupWindow: { start: '17:30', end: '19:00' }, surprise: false },

  // 川嶽小廚
  { id: 'p-cy-1', storeId: 'chuanyue', name: '家常福袋', category: 'chinese', description: '手工水餃 ×15 + 招牌滷味拼盤,晚間限量。', originalPrice: 240, price: 119, totalStock: 12, stockLeft: 6, image: IMG('1563245372-f21724e3856d'), allergens: ['gluten', 'soy', 'sesame'], pickupWindow: { start: '20:30', end: '21:30' }, surprise: true },
  { id: 'p-cy-2', storeId: 'chuanyue', name: '麻婆豆腐便當', category: 'chinese', description: '麻辣香濃麻婆豆腐配白飯,微辣過癮。', originalPrice: 130, price: 75, totalStock: 10, stockLeft: 4, image: IMG('1552566626-52f8b828add9'), allergens: ['soy', 'sesame'], pickupWindow: { start: '20:30', end: '21:30' }, surprise: false },
]

export const storeById = (id) => stores.find((s) => s.id === id)
export const productsByStore = (storeId) => products.filter((p) => p.storeId === storeId)
export const productById = (id) => products.find((p) => p.id === id)
