import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'

import { setUser } from '../features/auth/authSlice'
import { updateProfile } from '../api/authApi'

function ProfilePage() {
  const token = useSelector((state) => state.auth.token)
  const user = useSelector((state) => state.auth.user)

  const dispatch = useDispatch()

  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')

  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSave(event) {
    event.preventDefault()

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (
      trimmedName === user?.name &&
      trimmedEmail.toLowerCase() === user?.email?.toLowerCase()
    ) {
      setIsEditing(false)
      setError('')
      return
    }

    try {
      setIsSaving(true)
      setError('')
      setSuccess('')

      const updatedProfile = await updateProfile(token, {
        name: trimmedName,
        email: trimmedEmail,
      })

      dispatch(setUser(updatedProfile.user))

      setName(updatedProfile.user.name)
      setEmail(updatedProfile.user.email)

      setIsEditing(false)
      setSuccess('Your profile has been updated successfully.')
    } catch (error) {
      setError(error.message || 'Unable to update your profile.')
    } finally {
      setIsSaving(false)
    }
  }

  function handleCancel() {
    setName(user?.name || '')
    setEmail(user?.email || '')
    setError('')
    setIsEditing(false)
  }

  function handleEdit() {
    setName(user?.name || '')
    setEmail(user?.email || '')
    setError('')
    setSuccess('')
    setIsEditing(true)
  }

  return (
    <main className='page-container'>
      <section className='profile-card'>
        <div className='profile-card__header'>
          <div>
            <h1>My Account</h1>
            <p>Manage your personal information and account details.</p>
          </div>

          {!isEditing && (
            <button type='button' onClick={handleEdit}>
              Edit Profile
            </button>
          )}
        </div>

        {error && (
          <p className='profile-message profile-message--error' role='alert'>
            {error}
          </p>
        )}

        {success && (
          <p className='profile-message profile-message--success' role='status'>
            {success}
          </p>
        )}

        {isEditing ? (
          <form className='profile-form' onSubmit={handleSave}>
            <div className='profile-form__field'>
              <label htmlFor='profile-name'>Full Name</label>
              <input
                id='profile-name'
                type='text'
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={80}
                autoComplete='name'
                required
                disabled={isSaving}
              />
            </div>

            <div className='profile-form__field'>
              <label htmlFor='profile-email'>Email Address</label>
              <input
                id='profile-email'
                type='email'
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete='email'
                required
                disabled={isSaving}
              />
            </div>

            <div className='profile-form__actions'>
              <button type='submit' disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>

              <button type='button' onClick={handleCancel} disabled={isSaving}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className='profile-details'>
            <div className='profile-details__item'>
              <span>Full Name</span>
              <p>{user?.name || 'Not available'}</p>
            </div>

            <div className='profile-details__item'>
              <span>Email Address</span>
              <p>{user?.email || 'Not available'}</p>
            </div>

            <div className='profile-details__item'>
              <span>Account Type</span>
              <p>{user?.role || 'Not available'}</p>
            </div>

            <div className='profile-details__item'>
              <span>Member Since</span>
              <p>
                {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString()
                  : 'Not available'}
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

export default ProfilePage
