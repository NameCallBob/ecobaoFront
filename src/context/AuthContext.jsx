import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react'
import * as userData from '@/data/user.js'

const STORAGE_KEY = 'ecobao_auth'

/**
 * Demo 身分驗證(不做真實驗證)。支援兩種身分:
 *   role: 'user'  消費者
 *   role: 'store' 店家後台
 * login(email) / loginStore() / logout,持久化至 localStorage('ecobao_auth')。
 */
export const AuthContext = createContext(null)

// 內建 fallback,避免 @/data/user.js 未建立 / 匯出缺失時崩潰
const FALLBACK_USER = {
  id: 'u-demo',
  role: 'user',
  name: '環飽會員',
  email: 'demo@ecobao.tw',
  avatar: null,
  ecoPoints: 0,
  savedMeals: 0,
}
const FALLBACK_STORE = {
  id: 'store-demo',
  role: 'store',
  storeId: 'chenguang',
  name: '環飽店家',
  email: 'store@ecobao.tw',
  avatar: null,
}

const DEMO_USER = userData.demoUser ?? userData.default ?? FALLBACK_USER
const DEMO_STORE = userData.demoStore ?? FALLBACK_STORE

function getInitialUser() {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getInitialUser)

  useEffect(() => {
    try {
      if (user) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
      else window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* 忽略儲存失敗 */
    }
  }, [user])

  /** 消費者登入。傳入 email(可選)即以 demo 帳號帶入,不做真實驗證。 */
  const login = useCallback((email) => {
    const profile = {
      ...DEMO_USER,
      role: 'user',
      ...(email ? { email: String(email).trim() } : {}),
    }
    setUser(profile)
    return profile
  }, [])

  /** 店家端登入(demo)。 */
  const loginStore = useCallback((email) => {
    const profile = {
      ...DEMO_STORE,
      role: 'store',
      ...(email ? { email: String(email).trim() } : {}),
    }
    setUser(profile)
    return profile
  }, [])

  const logout = useCallback(() => setUser(null), [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isUser: user?.role === 'user',
      isStore: user?.role === 'store',
      login,
      loginStore,
      logout,
    }),
    [user, login, loginStore, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * 取得會員 API:
 * { user, isAuthenticated, isUser, isStore, login, loginStore, logout }
 */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth 必須在 <AuthProvider> 內使用')
  return ctx
}
