// ============================================================
//  前端狀態層 — Context 匯總 (barrel)
//  巢狀順序:Theme > Toast > Auth > Cart(見 AppProviders)
// ============================================================

export { ThemeProvider, useTheme, ThemeContext } from './ThemeContext'
export { ToastProvider, useToast, ToastContext } from './ToastContext'
export { AuthProvider, useAuth, AuthContext } from './AuthContext'
export {
  CartProvider,
  useCart,
  CartContext,
  COUPONS,
  computeDiscount,
} from './CartContext'
export { AppProviders } from './AppProviders'
