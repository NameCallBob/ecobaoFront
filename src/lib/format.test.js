import { describe, it, expect } from 'vitest'
import {
  currency,
  discountPercent,
  discountLabel,
  timeLeft,
  formatDate,
  ratingText,
} from './format'

describe('currency', () => {
  it('以 NT$ 前綴並加上千分位', () => {
    expect(currency(1280)).toBe('NT$1,280')
    expect(currency(99)).toBe('NT$99')
    expect(currency(1234567)).toBe('NT$1,234,567')
  })

  it('把 null / undefined / 非數字視為 0,不會產生 NT$NaN', () => {
    expect(currency(null)).toBe('NT$0')
    expect(currency(undefined)).toBe('NT$0')
    expect(currency('abc')).toBe('NT$0')
  })

  it('接受數字字串', () => {
    expect(currency('2500')).toBe('NT$2,500')
  })
})

describe('discountPercent', () => {
  it('由原價與特價算出折扣百分比(四捨五入)', () => {
    expect(discountPercent(320, 129)).toBe(60) // 129/320 ≈ 0.403 → -60%
    expect(discountPercent(100, 50)).toBe(50)
    expect(discountPercent(200, 150)).toBe(25)
  })

  it('沒有折扣(特價 >= 原價)或缺少原價時回傳 0', () => {
    expect(discountPercent(100, 100)).toBe(0)
    expect(discountPercent(100, 120)).toBe(0)
    expect(discountPercent(0, 50)).toBe(0)
    expect(discountPercent(undefined, 50)).toBe(0)
  })
})

describe('discountLabel', () => {
  it('轉成台灣慣用的「N 折」字樣', () => {
    expect(discountLabel(100, 60)).toBe('6 折')
    expect(discountLabel(100, 88)).toBe('9 折') // 0.88 → 四捨五入為 9 折
    expect(discountLabel(320, 129)).toBe('4 折')
  })

  it('無折扣時回傳 null,讓呼叫端可直接條件渲染', () => {
    expect(discountLabel(100, 100)).toBeNull()
    expect(discountLabel(100, 130)).toBeNull()
    expect(discountLabel(null, 50)).toBeNull()
  })
})

describe('timeLeft', () => {
  const now = new Date('2024-07-21T12:00:00Z')
  const inMinutes = (m) => new Date(now.getTime() + m * 60_000).toISOString()

  it('超過 24 小時以「天」表示,且不標記為緊急', () => {
    const r = timeLeft(inMinutes(60 * 50), now)
    expect(r).toEqual({ text: '剩 2 天', urgent: false, ended: false })
  })

  it('1–24 小時以「小時」表示,未滿 3 小時才算緊急', () => {
    expect(timeLeft(inMinutes(60 * 5), now)).toEqual({
      text: '剩 5 小時', urgent: false, ended: false,
    })
    expect(timeLeft(inMinutes(60 * 2), now)).toEqual({
      text: '剩 2 小時', urgent: true, ended: false,
    })
  })

  it('未滿 1 小時以「分鐘」表示,一律為緊急', () => {
    expect(timeLeft(inMinutes(45), now)).toEqual({
      text: '剩 45 分鐘', urgent: true, ended: false,
    })
  })

  it('已過期(含剛好到點)回傳已結束', () => {
    expect(timeLeft(inMinutes(-1), now)).toEqual({
      text: '已結束', urgent: true, ended: true,
    })
    expect(timeLeft(now.toISOString(), now)).toEqual({
      text: '已結束', urgent: true, ended: true,
    })
  })
})

describe('formatDate', () => {
  it('輸出 zh-TW 的年/月/日,月日補零', () => {
    expect(formatDate('2024-07-21T10:00:00+08:00')).toBe('2024/07/21')
  })
})

describe('ratingText', () => {
  it('有評論數時顯示一位小數的星等與則數', () => {
    expect(ratingText(4.75, 326)).toBe('4.8 (326)')
    expect(ratingText(5, 1)).toBe('5.0 (1)')
  })

  it('沒有評論時顯示提示文字而非 0.0 (0)', () => {
    expect(ratingText(0, 0)).toBe('尚無評價')
  })
})
