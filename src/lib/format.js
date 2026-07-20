/** 金額格式化 — NT$1,280 */
export function currency(value) {
  const n = Number(value) || 0
  return `NT$${n.toLocaleString('zh-TW')}`
}

/** 折扣百分比 — 由原價與特價計算,回傳整數 %(例如 6 折 → -40%) */
export function discountPercent(original, price) {
  if (!original || original <= price) return 0
  return Math.round((1 - price / original) * 100)
}

/** 折數顯示 — 0.6 → 6 折 */
export function discountLabel(original, price) {
  if (!original || original <= price) return null
  const ratio = Math.round((price / original) * 10)
  return `${ratio} 折`
}

/** 相對時間 — 用於「剩 2 小時」剩食倒數 */
export function timeLeft(isoDeadline, now = new Date()) {
  const end = new Date(isoDeadline)
  const diffMs = end - now
  if (diffMs <= 0) return { text: '已結束', urgent: true, ended: true }
  const mins = Math.floor(diffMs / 60000)
  const hours = Math.floor(mins / 60)
  if (hours >= 24) return { text: `剩 ${Math.floor(hours / 24)} 天`, urgent: false, ended: false }
  if (hours >= 1) return { text: `剩 ${hours} 小時`, urgent: hours < 3, ended: false }
  return { text: `剩 ${mins} 分鐘`, urgent: true, ended: false }
}

/** 日期 — 2024/07/21 */
export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

/** 星等顯示字串 */
export function ratingText(rating, count) {
  return count ? `${rating.toFixed(1)} (${count})` : '尚無評價'
}
