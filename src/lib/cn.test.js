import { describe, it, expect } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('串接多個 class', () => {
    expect(cn('px-2', 'py-1')).toBe('px-2 py-1')
  })

  it('後者覆蓋前者衝突的 Tailwind 樣式(這是元件 className 覆寫的基礎)', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
    expect(cn('bg-primary text-white', 'bg-danger')).toBe('text-white bg-danger')
  })

  it('忽略 falsy 值,支援條件式 class', () => {
    expect(cn('base', false && 'hidden', null, undefined, '')).toBe('base')
    const active = true
    expect(cn('base', active && 'font-bold')).toBe('base font-bold')
  })

  it('支援陣列與物件語法', () => {
    expect(cn(['a', 'b'], { c: true, d: false })).toBe('a b c')
  })
})
