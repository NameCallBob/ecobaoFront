import { ThemeProvider } from './ThemeContext'
import { ToastProvider } from './ToastContext'
import { AuthProvider } from './AuthContext'
import { CartProvider } from './CartContext'

/**
 * 全站 Provider 組合,供 main.jsx 包住 <App />。
 * 巢狀順序:Theme > Toast > Auth > Cart
 * (Cart 於加入商品時會用到 Toast,故 Toast 必須在外層)
 *
 * <AppProviders><App /></AppProviders>
 */
export function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}

export default AppProviders
