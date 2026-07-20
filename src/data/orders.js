// ============================================================
//  Demo 使用者歷史訂單 seed 資料 (純前端 demo)
//  api.js 首次載入時可用 seedOrders 初始化 localStorage。
//  status: '已完成' | '待取貨'
//  pickupCode: 取貨核銷 4 碼
//  storeId 對應 stores.js;items 價格為剩食優惠價。
// ============================================================

export const seedOrders = [
  {
    id: 'EB240712-0481',
    date: '2024-07-12T18:35:00+08:00',
    storeId: 'chenguang',
    storeName: '晨光麵包坊',
    items: [
      { name: '麵包驚喜福袋', qty: 1, price: 129 },
      { name: '奶油可頌 ×3', qty: 1, price: 89 },
    ],
    total: 218,
    status: '已完成',
    pickupCode: '4820',
  },
  {
    id: 'EB240705-0316',
    date: '2024-07-05T20:20:00+08:00',
    storeId: 'greenhill',
    storeName: '綠丘沙拉吧',
    items: [
      { name: '蔬食穀物福袋', qty: 1, price: 139 },
      { name: '當季水果盒', qty: 2, price: 79 },
    ],
    total: 297,
    status: '已完成',
    pickupCode: '5310',
  },
  {
    id: 'EB240628-0207',
    date: '2024-06-28T13:40:00+08:00',
    storeId: 'agu',
    storeName: '阿古早味便當',
    items: [{ name: '惜食排骨便當', qty: 2, price: 55 }],
    total: 110,
    status: '已完成',
    pickupCode: '7240',
  },
  {
    id: 'EB240721-0559',
    date: '2024-07-21T21:00:00+08:00',
    storeId: 'volcano',
    storeName: '火山炸雞',
    items: [
      { name: '炸物驚喜福袋', qty: 1, price: 119 },
      { name: '黃金雞塊 ×10', qty: 1, price: 69 },
    ],
    total: 188,
    status: '待取貨',
    pickupCode: '3480',
  },
  {
    id: 'EB240719-0492',
    date: '2024-07-19T22:10:00+08:00',
    storeId: 'zhenyan',
    storeName: '珍研茶事',
    items: [{ name: '飲品福袋 (2 杯)', qty: 1, price: 69 }],
    total: 69,
    status: '待取貨',
    pickupCode: '6180',
  },
]
