// ============================================================
//  Demo 帳號 seed (純前端 demo,不做真實驗證)
//  AuthContext 以 role 判斷 isUser / isStore;Navbar 讀 name / email / avatar。
//  demoUser  — 消費者端登入帳號
//  demoStore — 店家後台登入帳號(對應 stores.js 的 volcano「火山炸雞」)
//  avatar 使用 ui-avatars 產生;離線時 SmartImage 會退回品牌佔位。
// ============================================================

/** 消費者 demo 帳號 */
export const demoUser = {
  id: 'u-demo',
  role: 'user',
  name: '林小綠',
  email: 'eco.demo@ecobao.tw',
  phone: '0912-345-678',
  avatar:
    'https://ui-avatars.com/api/?name=%E6%9E%97%E5%B0%8F%E7%B6%A0&background=059669&color=fff&size=256&font-size=0.4&bold=true',
  memberSince: '2023-03-08', // 加入日期(ISO)
  joinedAt: '2023-03-08', // 相容既有欄位
  allergens: ['peanut', 'crustaceans'], // 對應 allergens.js id
  preferences: ['vegetarian', 'bakery'], // 對應 categories.js id
  savedMeals: 38, // 累計拯救餐數
  co2Saved: 95, // 減碳量(公斤);約每份 2.5kg × 38 份
  ecoPoints: 1280, // 環飽點數(相容既有欄位)
  passwordHint: 'demo1234', // demo 登入提示(純展示,勿放真實密碼)
}

/** 店家端 demo 帳號 (對應 stores.js 的 volcano「火山炸雞」) */
export const demoStore = {
  id: 'store-demo',
  role: 'store',
  storeId: 'volcano',
  name: '火山炸雞',
  ownerName: '王火山',
  email: 'volcano.store@ecobao.tw',
  phone: '07-615-2233',
  avatar:
    'https://ui-avatars.com/api/?name=%E7%81%AB%E5%B1%B1%E7%82%B8%E9%9B%9E&background=D97706&color=fff&size=256&font-size=0.36&bold=true',
  memberSince: '2022-11-15', // 加入日期(ISO)
  area: '高雄 · 燕巢區',
  address: '高雄市燕巢區深中路 58 號',
  passwordHint: 'store1234', // demo 登入提示(純展示,勿放真實密碼)
}

export default demoUser
