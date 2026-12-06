import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'

import {
  getCategories,
  uploadCategoryImage,
  createCategory,
  updateCategory,
} from '../api/categoryApi'

function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = useSelector((state) => state.auth.token)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })

  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const imagePreviewUrl = useRef(null)

  const [editingCategory, setEditingCategory] = useState(null)

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let ignore = false

    async function fetchCategories() {
      try {
        setLoading(true)
        setError('')

        const data = await getCategories()

        if (!ignore) {
          setCategories(data)
        }
      } catch (error) {
        if (!ignore) {
          setError(error.message || 'Unable to load categories.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchCategories()

    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    return () => {
      if (imagePreviewUrl.current) {
        URL.revokeObjectURL(imagePreviewUrl.current)
      }
    }
  }, [])

  function handleInputChange(event) {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function handleImageChange(event) {
    const selectedImage = event.target.files?.[0] || null

    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current)
      imagePreviewUrl.current = null
    }

    setImage(selectedImage)

    if (selectedImage) {
      const previewUrl = URL.createObjectURL(selectedImage)

      imagePreviewUrl.current = previewUrl
      setImagePreview(previewUrl)
    } else {
      setImagePreview(editingCategory?.imageUrl || '')
    }
  }

  function resetForm() {
    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current)
      imagePreviewUrl.current = null
    }

    setImagePreview('')

    setFormData({
      name: '',
      description: '',
    })

    setImage(null)
    setEditingCategory(null)
    setFormError('')
  }

  function handleEdit(category) {
    setEditingCategory(category)

    setFormData({
      name: category.name,
      description: category.description || '',
    })

    if (imagePreviewUrl.current) {
      URL.revokeObjectURL(imagePreviewUrl.current)
      imagePreviewUrl.current = null
    }

    setImagePreview(category.imageUrl || '')

    setImage(null)
    setFormError('')
    setSuccessMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    try {
      setSubmitting(true)
      setFormError('')
      setSuccessMessage('')

      let imageUrl = editingCategory?.imageUrl || ''

      if (image) {
        const uploadResult = await uploadCategoryImage(image, token)
        imageUrl = uploadResult.imageUrl
      }

      const categoryData = {
        ...formData,
        ...(imageUrl && { imageUrl }),
      }

      if (editingCategory) {
        const updatedCategory = await updateCategory(
          token,
          editingCategory._id,
          categoryData,
        )

        setCategories((current) =>
          current.map((category) =>
            category._id === updatedCategory._id ? updatedCategory : category,
          ),
        )
      } else {
        const newCategory = await createCategory(token, categoryData)

        setCategories((current) => [...current, newCategory])
      }

      const wasEditing = Boolean(editingCategory)

      resetForm()

      setSuccessMessage(
        wasEditing
          ? 'Category updated successfully!'
          : 'Category created successfully!',
      )
    } catch (error) {
      setFormError(error.message || 'Failed to save category.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p>Loading categories...</p>
  }

  if (error) {
    return <p role='alert'>{error}</p>
  }

  return (
    <main className='page-container admin-categories-page'>
      <h2>Admin - Category Management</h2>

      <section className='admin-category-form'>
        <form className='admin-category-form__form' onSubmit={handleSubmit}>
          <h3 className='admin-category-form__title'>
            {editingCategory ? 'Edit Category' : 'Add New Category'}
          </h3>

          <label className='admin-category-form__field'>
            Category Name
            <input
              className='admin-category-form__input'
              type='text'
              name='name'
              value={formData.name}
              onChange={handleInputChange}
              minLength={2}
              maxLength={50}
              required
            />
          </label>

          <label className='admin-category-form__field'>
            Description
            <textarea
              className='admin-category-form__textarea'
              name='description'
              value={formData.description}
              onChange={handleInputChange}
              maxLength={200}
            />
          </label>

          <label className='admin-category-form__field'>
            Category Image (optional)
            <input
              className='admin-category-form__file'
              type='file'
              accept='image/*'
              onChange={handleImageChange}
            />
          </label>

          {imagePreview && (
            <div className='admin-category-form__preview'>
              <img src={imagePreview} alt='Category preview' />
            </div>
          )}

          {formError && <p role='alert'>{formError}</p>}

          {successMessage && <p role='status'>{successMessage}</p>}

          <div className='admin-category-form__actions'>
            <button
              className='admin-category-form__submit'
              type='submit'
              disabled={submitting || !token}
            >
              {submitting
                ? editingCategory
                  ? 'Updating...'
                  : 'Creating...'
                : editingCategory
                  ? 'Update Category'
                  : 'Create Category'}
            </button>

            {editingCategory && (
              <button
                className='admin-category-form__cancel'
                type='button'
                onClick={resetForm}
                disabled={submitting}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <div className='admin-categories-summary'>
        <p>Total categories: {categories.length}</p>
      </div>

      {categories.length === 0 ? (
        <p>No categories found.</p>
      ) : (
        <section className='admin-categories-list'>
          {categories.map((category) => (
            <article className='admin-category-card' key={category._id}>
              <div className='admin-category-card__image'>
                {category.imageUrl ? (
                  <img src={category.imageUrl} alt={category.name} />
                ) : (
                  <span>No image available</span>
                )}
              </div>

              <div className='admin-category-card__content'>
                <h3>{category.name}</h3>

                <p>{category.description || 'No description provided.'}</p>

                <div className='admin-category-card__actions'>
                  <button
                    className='admin-category-card__edit'
                    type='button'
                    onClick={() => handleEdit(category)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}

export default AdminCategoriesPage
