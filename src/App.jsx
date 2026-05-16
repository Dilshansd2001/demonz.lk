import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import { OrganizationSchema, WebsiteSchema } from './components/StructuredData'
import PremiumCursor from './components/PremiumCursor'

const DemonzHome = lazy(() => import('./components/DemonzHome'))
const ShopAll = lazy(() => import('./components/ShopAll'))
const ProductDetail = lazy(() => import('./components/ProductDetail'))
const CartPage = lazy(() => import('./components/Cart'))
const Checkout = lazy(() => import('./components/Checkout'))
const OrderSuccess = lazy(() => import('./components/OrderSuccess'))
const CustomizeTShirt = lazy(() => import('./components/CustomizeTShirt'))
const AdminLogin = lazy(() => import('./components/AdminLogin'))
const AdminDashboard = lazy(() => import('./components/AdminDashboard'))
const PaymentProcessing = lazy(() => import('./components/PaymentProcessing'))
const PaymentCancel = lazy(() => import('./components/PaymentCancel'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-[#7bd1f9] border-t-transparent rounded-full animate-spin" />
        <p className="font-['Inter'] text-[14px] leading-5 text-[#bec8ce]">Loading...</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ToastProvider>
            <PremiumCursor />
            <OrganizationSchema />
            <WebsiteSchema />
            <Suspense fallback={<PageLoader />}>
              <AnimatedAppRoutes />
            </Suspense>
          </ToastProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

function AnimatedAppRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -14, filter: 'blur(8px)' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route element={<Layout />}>
            <Route path="/" element={<DemonzHome />} />
            <Route path="/shop" element={<ShopAll />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order/:id" element={<OrderSuccess />} />
            <Route path="/customize" element={<CustomizeTShirt />} />
            <Route path="/payment/return" element={<PaymentProcessing />} />
            <Route path="/payment/cancel" element={<PaymentCancel />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}
