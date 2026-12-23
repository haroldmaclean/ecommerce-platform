import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import Navbar from './components/Navbar'

import {
  cartLoadStarted,
  cartLoadFailed,
  setCart,
} from './features/cart/cartSlice'
import {
  clearToken,
  setToken,
  setUser,
  setAuthInitialized,
} from './features/auth/authSlice'

import { Routes, Route } from 'react-router-dom'

import HomePage from './pages/HomePage'

import ProductsPage from './pages/ProductsPage'
import ProductDetailsPage from './pages/ProductDetailsPage'

import CartPage from './pages/CartPage'

import OrdersPage from './pages/OrdersPage'
import OrderDetailsPage from './pages/OrderDetailsPage'

import ProfilePage from './pages/ProfilePage'

import AdminProductsPage from './pages/AdminProductsPage'
import AdminOrdersPage from './pages/AdminOrdersPage'
import AdminCategoriesPage from './pages/AdminCategoriesPage'

import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import RegisterPage from './pages/RegisterPage'
import LoginPage from './pages/LoginPage'
import LogoutPage from './pages/LogoutPage'

import { getCart } from './api/cartApi'
import { getProfile, getStoredToken } from './api/authApi'

import { loadCart, saveCart } from './storage/cartStorage'

import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'

import CheckoutPage from './pages/CheckoutPage'

import './App.css'

function App() {
  const token = useSelector((state) => state.auth.token)

  const [cartHydrated, setCartHydrated] = useState(false)

  const [cartRetryCount, setCartRetryCount] = useState(0)

  const [guestCartPersistenceEnabled, setGuestCartPersistenceEnabled] =
    useState(false)

  const [notification, setNotification] = useState(null)

  const dispatch = useDispatch()

  const reduxCart = useSelector((state) => state.cart.items)

  function showNotification(type, message) {
    setNotification({ type, message })
  }

  useEffect(() => {
    if (!notification) return

    const timer = setTimeout(() => {
      setNotification(null)
    }, 5000)

    return () => clearTimeout(timer)
  }, [notification])

  function retryCartHydration() {
    setCartRetryCount((count) => count + 1)
  }

  useEffect(() => {
    async function initializeAuth() {
      const storedToken = getStoredToken()

      if (storedToken) {
        dispatch(setToken(storedToken))

        try {
          const profile = await getProfile(storedToken)

          dispatch(setUser(profile.user))
        } catch (error) {
          console.error('Failed to restore user profile:', error)

          if (error.status === 401) {
            localStorage.removeItem('token')
            dispatch(clearToken())
          }
        }
      }

      dispatch(setAuthInitialized())
    }

    initializeAuth()
  }, [dispatch])

  useEffect(() => {
    let ignore = false

    async function hydrateCart() {
      const storedToken = getStoredToken()

      if (!storedToken) {
        const savedCart = loadCart()

        dispatch(setCart(savedCart))

        setCartHydrated(true)
        setGuestCartPersistenceEnabled(true)

        return
      }

      setGuestCartPersistenceEnabled(false)
      dispatch(cartLoadStarted())

      try {
        const serverCart = await getCart(storedToken)

        if (ignore) return

        dispatch(setCart(serverCart.items || []))

        setCartHydrated(true)
      } catch (error) {
        if (ignore) return

        console.error('Failed to load authenticated cart:', error)

        if (error.status === 401) {
          localStorage.removeItem('token')

          setGuestCartPersistenceEnabled(false)

          dispatch(clearToken())

          setCartHydrated(true)
        } else {
          dispatch(
            cartLoadFailed(
              error.message || 'Unable to load your cart. Please try again.',
            ),
          )
        }
      }
    }

    hydrateCart()
    return () => {
      ignore = true
    }
  }, [token, dispatch, cartRetryCount])

  useEffect(() => {
    if (!token && cartHydrated && guestCartPersistenceEnabled) {
      saveCart(reduxCart)
    }
  }, [reduxCart, token, cartHydrated, guestCartPersistenceEnabled])

  return (
    <>
      <Navbar />
      {notification && (
        <div
          className={`app-notification app-notification--${notification.type}`}
          role={notification.type === 'error' ? 'alert' : 'status'}
        >
          {notification.message}
        </div>
      )}

      <Routes>
        <Route path='/' element={<HomePage />} />

        <Route path='/products' element={<ProductsPage />} />

        <Route path='/products/:productId' element={<ProductDetailsPage />} />

        <Route
          path='/cart'
          element={<CartPage onRetry={retryCartHydration} />}
        />

        <Route
          path='/forgot-password'
          element={<ForgotPasswordPage showNotification={showNotification} />}
        />

        <Route
          path='/reset-password'
          element={<ResetPasswordPage showNotification={showNotification} />}
        />

        <Route
          path='/register'
          element={<RegisterPage showNotification={showNotification} />}
        />

        <Route
          path='/login'
          element={<LoginPage showNotification={showNotification} />}
        />

        <Route path='/logout' element={<LogoutPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path='/profile' element={<ProfilePage />} />
          <Route path='/checkout' element={<CheckoutPage />} />
          <Route path='/orders' element={<OrdersPage />} />
          <Route path='/orders/:orderId' element={<OrderDetailsPage />} />

          {/* Authenticated admin routes */}
          <Route element={<AdminRoute />}>
            <Route path='/admin/orders' element={<AdminOrdersPage />} />
            <Route path='/admin/products' element={<AdminProductsPage />} />
            <Route path='/admin/categories' element={<AdminCategoriesPage />} />
          </Route>
        </Route>
      </Routes>
    </>
  )
}

export default App
