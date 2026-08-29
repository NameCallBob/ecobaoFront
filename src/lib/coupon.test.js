import { describe, it, expect, vi } from 'vitest'
import { getStoredCoupon, setStoredCoupon, clearStoredCoupon } from './coupon'

const KEY = 'ecobao_coupon'

describe('折價券暫存', () => {
  it('未儲存時回傳 null', () => {
    expect(getStoredCoupon()).toBeNull()
  })

  it('儲存後可讀回,並自動去空白轉大寫', () => {
    setStoredCoupon('  welcome50 ')
    expect(localStorage.getItem(KEY)).toBe('WELCOME50')
    expect(getStoredCoupon()).toBe('WELCOME50')
  })

  it('空字串不會覆寫既有的代碼', () => {
    setStoredCoupon('ECO10')
    setStoredCoupon('')
    expect(getStoredCoupon()).toBe('ECO10')
  })

  it('clear 之後回到 null', () => {
    setStoredCoupon('ECO10')
    clearStoredCoupon()
    expect(getStoredCoupon()).toBeNull()
  })

  it('localStorage 讀取拋錯(如隱私模式)時不炸,回傳 null', () => {
    const spy = vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    expect(() => getStoredCoupon()).not.toThrow()
    expect(getStoredCoupon()).toBeNull()
    spy.mockRestore()
  })

  it('localStorage 寫入拋錯(如配額滿)時不炸', () => {
    const spy = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    expect(() => setStoredCoupon('ECO10')).not.toThrow()
    spy.mockRestore()
  })
})
