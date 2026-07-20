// ============================================================
//  折價券 seed 資料 (純前端 demo)
//  type: 'amount' 折抵固定金額(value = 元)
//        'percent' 折扣百分比(value = 折數,如 90 表示 9 折 / 打 9 折)
//  minSpend: 最低消費門檻(0 表示無門檻)
//  expires: 到期日 ISO 字串
// ============================================================

export const coupons = [
  {
    code: 'WELCOME50',
    title: '新會員見面禮',
    type: 'amount',
    value: 50,
    minSpend: 150,
    expires: '2026-12-31T23:59:59+08:00',
    description: '首次加入環飽的專屬好禮,單筆滿 NT$150 立折 NT$50。',
  },
  {
    code: 'ECO10',
    title: '惜食 9 折券',
    type: 'percent',
    value: 90,
    minSpend: 100,
    expires: '2026-09-30T23:59:59+08:00',
    description: '單筆滿 NT$100 享全單 9 折,一起用行動支持減少剩食。',
  },
  {
    code: 'GREEN20',
    title: '即期救援金',
    type: 'amount',
    value: 20,
    minSpend: 0,
    expires: '2026-08-15T23:59:59+08:00',
    description: '無門檻立折 NT$20,快搶下即期福袋,別讓美味被浪費!',
  },
  {
    code: 'BAG88',
    title: '福袋 88 折',
    type: 'percent',
    value: 88,
    minSpend: 200,
    expires: '2026-10-31T23:59:59+08:00',
    description: '單筆滿 NT$200 享 88 折,揪團撿福袋更超值。',
  },
  {
    code: 'STUDENT30',
    title: '學生惜食金',
    type: 'amount',
    value: 30,
    minSpend: 120,
    expires: '2026-11-30T23:59:59+08:00',
    description: '學生族專屬,滿 NT$120 折 NT$30,省荷包也愛地球。',
  },
]

export const couponByCode = (code) =>
  coupons.find((c) => c.code.toUpperCase() === String(code ?? '').trim().toUpperCase())
