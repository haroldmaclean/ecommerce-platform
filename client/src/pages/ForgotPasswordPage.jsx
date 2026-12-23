import { useState } from 'react'
import { Link } from 'react-router-dom'
import { requestPasswordReset } from '../api/authApi'

function ForgotPasswordPage({ showNotification }) {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (isLoading) return

    setIsLoading(true)

    try {
      await requestPasswordReset(email)

      showNotification(
        'success',
        'If an account exists with that email, you will receive a password reset link.',
      )
    } catch (error) {
      console.error('Password reset request failed:', error)

      showNotification(
        'error',
        error.message ||
          'Unable to request a password reset. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className='page-container auth-page'>
      <section className='auth-card'>
        <h1>Forgot Password?</h1>

        <p className='auth-card__description'>
          Enter your email address and we'll send you a link to reset your
          password.
        </p>

        <form className='auth-form' onSubmit={handleSubmit}>
          <div className='auth-form__field'>
            <label htmlFor='forgot-password-email'>Email</label>

            <input
              id='forgot-password-email'
              type='email'
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <button
            className='auth-form__submit'
            type='submit'
            disabled={isLoading}
          >
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <p className='auth-card__footer'>
          Remember your password? <Link to='/login'>Sign in</Link>
        </p>
      </section>
    </main>
  )
}

export default ForgotPasswordPage
