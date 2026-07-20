// ============================================================
//  折價券暫存 — 跨頁面(購物車 → 結帳)保留使用者輸入的折價券代碼。
//  只存代碼字串;實際折抵一律由 api.applyCoupon(code, subtotal) 依當下
//  小計重新驗算,避免小計變動後折抵金額失真。
// ============================================================

const KEY = 'ecobao_coupon'

/** 讀取已套用的折價券代碼(無則 null) */
export function getStoredCoupon() {
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage.getItem(KEY) || null
  } catch {
    return null
  }
}

/** 儲存折價券代碼(自動轉大寫) */
export function setStoredCoupon(code) {
  try {
    if (typeof localStorage !== 'undefined' && code) {
      localStorage.setItem(KEY, String(code).trim().toUpperCase())
    }
  } catch {
    /* 忽略寫入失敗 */
  }
}

/** 清除折價券(結帳完成或移除時) */
export function clearStoredCoupon() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(KEY)
  } catch {
    /* 忽略 */
  }
}
