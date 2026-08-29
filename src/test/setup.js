// Vitest 全域設定 — 每個測試檔共用。
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'

// jsdom 未實作 matchMedia,ThemeContext / framer-motion 的
// prefers-reduced-motion 查詢需要它。
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  })
}

// jsdom 未實作 IntersectionObserver / ResizeObserver(SmartImage、Recharts 會用到)
if (!window.IntersectionObserver) {
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return [] }
  }
}
if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

// --- localStorage ---
// Node 20+ 內建了一個實驗性的 localStorage 全域;未加 --localstorage-file 時
// 它的值是 undefined,並且會遮蔽 jsdom 掛上的實作,導致
// `window.localStorage` 取到 undefined。此處補上一份記憶體版 Storage,
// 讓 CartContext / lib/api.js / lib/coupon.js 的持久化邏輯能被測到。
function createMemoryStorage() {
  let map = new Map()
  return {
    get length() { return map.size },
    key: (i) => Array.from(map.keys())[i] ?? null,
    getItem: (k) => (map.has(String(k)) ? map.get(String(k)) : null),
    setItem: (k, v) => { map.set(String(k), String(v)) },
    removeItem: (k) => { map.delete(String(k)) },
    clear: () => { map.clear() },
  }
}
if (!globalThis.localStorage || typeof globalThis.localStorage.getItem !== 'function') {
  Object.defineProperty(globalThis, 'localStorage', {
    value: createMemoryStorage(),
    configurable: true,
    writable: true,
  })
}

// 每個測試都從乾淨的 localStorage 與 DOM 開始,避免測試間互相污染。
beforeEach(() => {
  window.localStorage.clear()
})
afterEach(() => {
  cleanup()
  window.localStorage.clear()
})
