import { HashRouter, Routes, Route } from 'react-router-dom'

import CustomerLayout from '@/components/layout/CustomerLayout'
import StoreLayout from '@/components/layout/StoreLayout'

// 消費者端頁面
import Home from '@/pages/customer/Home'
import Menu from '@/pages/customer/Menu'
import StoreDetail from '@/pages/customer/StoreDetail'
import Cart from '@/pages/customer/Cart'
import Checkout from '@/pages/customer/Checkout'
import OrderSuccess from '@/pages/customer/OrderSuccess'
import UserOrders from '@/pages/customer/UserOrders'
import UserProfile from '@/pages/customer/UserProfile'
import Activities from '@/pages/customer/Activities'
import ActivityDetail from '@/pages/customer/ActivityDetail'
import About from '@/pages/customer/About'
import FAQ from '@/pages/customer/FAQ'
import Login from '@/pages/customer/Login'
import Register from '@/pages/customer/Register'
import NotFound from '@/pages/customer/NotFound'

// 店家後台頁面
import StoreLogin from '@/pages/store/StoreLogin'
import StoreDashboard from '@/pages/store/StoreDashboard'
import StoreProducts from '@/pages/store/StoreProducts'
import StoreProductForm from '@/pages/store/StoreProductForm'
import StoreOrders from '@/pages/store/StoreOrders'
import StoreOrderHistory from '@/pages/store/StoreOrderHistory'
import StoreFeedback from '@/pages/store/StoreFeedback'

/**
 * 全站路由。GitHub Pages 靜態託管採用 HashRouter,
 * 免除伺服器端重寫設定即可支援深層連結與重新整理。
 *
 * · 消費者端:包在 <CustomerLayout>(Navbar + Footer)
 * · 店家後台:/store-login 獨立;/store-admin 之下包在 <StoreLayout>(側邊欄)
 */
export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* ---- 消費者端 ---- */}
        <Route element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="menu" element={<Menu />} />
          <Route path="store/:id" element={<StoreDetail />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-success" element={<OrderSuccess />} />
          <Route path="orders" element={<UserOrders />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="activities" element={<Activities />} />
          <Route path="activity/:id" element={<ActivityDetail />} />
          <Route path="about" element={<About />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>

        {/* ---- 店家登入(無後台側邊欄)---- */}
        <Route path="/store-login" element={<StoreLogin />} />

        {/* ---- 店家後台 ---- */}
        <Route path="/store-admin" element={<StoreLayout />}>
          <Route index element={<StoreDashboard />} />
          <Route path="products" element={<StoreProducts />} />
          <Route path="products/new" element={<StoreProductForm />} />
          <Route path="products/:id" element={<StoreProductForm />} />
          <Route path="orders" element={<StoreOrders />} />
          <Route path="history" element={<StoreOrderHistory />} />
          <Route path="feedback" element={<StoreFeedback />} />
        </Route>

        {/* ---- 404 ---- */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  )
}
