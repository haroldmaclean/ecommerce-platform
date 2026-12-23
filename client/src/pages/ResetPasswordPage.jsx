import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../api/authApi'

function ResetPasswordPage({ showNotification }) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const token = searchParams.get('token')

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (isLoading) return

    if (!token) {
      showNotification(
        'error',
        'This password reset link is invalid. Please request a new one.',
      )
      return
    }

    if (newPassword.length < 8) {
      showNotification(
        'error',
        'Your new password must contain at least 8 characters.',
      )
      return
    }

    if (newPassword !== confirmPassword) {
      showNotification('error', 'Your passwords do not match.')
      return
    }

    setIsLoading(true)

    try {
      await resetPassword(token, newPassword)

      showNotification(
        'success',
        'Your password has been reset successfully. Please log in.',
      )

      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Password reset failed:', error)

      showNotification(
        'error',
        error.message || 'Unable to reset your password. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  if (!token) {
    return (
      <main className='page-container auth-page'>
        <section className='auth-card'>
          <h1>Invalid Reset Link</h1>

          <p className='auth-card__description'>
            This password reset link is missing its token. Please request a new
            password reset link.
          </p>

          <p className='auth-card__footer'>
            <Link to='/forgot-password'>Request a new reset link</Link>
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className='page-container auth-page'>
      <section className='auth-card'>
        <h1>Reset Password</h1>

        <p className='auth-card__description'>
          Choose a new password for your account.
        </p>

        <form className='auth-form' onSubmit={handleSubmit}>
          <div className='auth-form__field'>
            <label htmlFor='new-password'>New Password</label>

            <div className='auth-password-wrapper'>
              <input
                id='new-password'
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                minLength={8}
                required
              />

              <button
                className='auth-password-toggle'
                type='button'
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((previous) => !previous)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className='auth-form__field'>
            <label htmlFor='confirm-password'>Confirm New Password</label>

            <div className='auth-password-wrapper'>
              <input
                id='confirm-password'
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                minLength={8}
                required
              />

              <button
                className='auth-password-toggle'
                type='button'
                aria-label={
                  showConfirmPassword ? 'Hide password' : 'Show password'
                }
                aria-pressed={showConfirmPassword}
                onClick={() => setShowConfirmPassword((previous) => !previous)}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            className='auth-form__submit'
            type='submit'
            disabled={isLoading}
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <p className='auth-card__footer'>
          Remember your password? <Link to='/login'>Sign in</Link>
        </p>
      </section>
    </main>
  )
}

export default ResetPasswordPage
