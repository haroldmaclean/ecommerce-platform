import { useEffect, useState } from 'react'

import { Eye, EyeOff, LoaderCircle } from 'lucide-react'

import { useSelector, useDispatch } from 'react-redux'

import { useLocation, useNavigate } from 'react-router-dom'

import { setCart } from '../features/cart/cartSlice'
import { clearToken, setToken, setUser } from '../features/auth/authSlice'

import { getProfile } from '../api/authApi'

import { loginWorkflow } from '../workflows/authWorkflow'

function LoginPage({ showNotification }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [warningMessage, setWarningMessage] = useState('')

  const cart = useSelector((state) => state.cart.items)

  const location = useLocation()
  const navigate = useNavigate()

  const requestedPath = location.state?.from

  const from =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/') &&
    !requestedPath.startsWith('//') &&
    !requestedPath.includes('\\')
      ? requestedPath
      : '/products'

  const dispatch = useDispatch()

  useEffect(() => {
    if (!errorMessage) return

    const timer = setTimeout(() => {
      setErrorMessage('')
    }, 5000)

    return () => clearTimeout(timer)
  }, [errorMessage])

  useEffect(() => {
    if (!warningMessage) return

    const timer = setTimeout(() => {
      setWarningMessage('')
    }, 5000)

    return () => clearTimeout(timer)
  }, [warningMessage])

  async function handleSubmit(event) {
    event.preventDefault()

    if (isLoading) return

    setIsLoading(true)
    setErrorMessage('')

    try {
      const anonymousCart = [...cart]
      const result = await loginWorkflow(email, password, anonymousCart)

      // Authentication succeeded.
      localStorage.setItem('token', result.token)
      dispatch(setToken(result.token))

      // Collect any problems without overwriting earlier warnings.
      const warnings = []

      if (result.cartSyncError) {
        warnings.push(
          `You are signed in, but your cart could not be synchronized: ${result.cartSyncError}`,
        )
      } else {
        dispatch(setCart(result.cart))
        localStorage.removeItem('cart')
      }

      // Retrieve the authenticated user's profile.
      try {
        const profile = await getProfile(result.token)
        dispatch(setUser(profile.user))
      } catch (profileError) {
        console.error('Failed to retrieve profile:', profileError)

        if (profileError.status === 401) {
          localStorage.removeItem('token')
          dispatch(clearToken())

          setErrorMessage(
            'Your session could not be verified. Please sign in again.',
          )
          return
        }

        warnings.push(
          'You are signed in, but your profile could not be loaded.',
        )
      }

      // Show one notification after all login steps have completed.
      if (warnings.length > 0) {
        showNotification('warning', warnings.join(' '))
      } else {
        showNotification('success', 'You have successfully signed in.')
      }

      navigate(from, { replace: true })
    } catch (error) {
      console.error('Login failed:', error)
      setErrorMessage(error.message || 'Unable to sign in. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }
  return (
    <main className='page-container auth-page'>
      <section className='auth-card'>
        <h1>Welcome Back</h1>
        <p className='auth-card__description'>
          Sign in to access your account and orders.
        </p>

        <form className='auth-form' onSubmit={handleSubmit}>
          {errorMessage && (
            <p
              className='auth-form__feedback auth-form__feedback--error'
              role='alert'
            >
              {errorMessage}
            </p>
          )}

          {warningMessage && (
            <p
              className='auth-form__feedback auth-form__feedback--warning'
              role='status'
            >
              {warningMessage}
            </p>
          )}

          <div className='auth-form__field'>
            <label htmlFor='login-email'>Email</label>
            <input
              id='login-email'
              type='email'
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className='auth-form__field'>
            <label htmlFor='login-password'>Password</label>

            <div className='auth-password-wrapper'>
              <input
                id='login-password'
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                type='button'
                className='auth-password-toggle'
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            className='auth-form__submit'
            type='submit'
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <LoaderCircle className='auth-form__spinner' size={18} />
                Signing in...
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>
      </section>
    </main>
  )
}

export default LoginPage
