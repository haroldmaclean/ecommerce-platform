const API_URL =
  'https://ecommerce-platform-api-2ze0.onrender.com/api/categories'

export async function getCategories() {
  const response = await fetch(API_URL)

  if (!response.ok) {
    throw new Error('Failed to fetch categories')
  }

  return response.json()
}

export async function uploadCategoryImage(file, token) {
  const formData = new FormData()

  formData.append('image', file)

  const response = await fetch(`${API_URL}/upload-image`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  })

  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.message || 'Failed to upload category image')
  }

  return response.json()
}

export async function createCategory(token, categoryData) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(categoryData),
  })

  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.message || 'Failed to create category')
  }

  return response.json()
}

export async function updateCategory(token, categoryId, categoryData) {
  const response = await fetch(`${API_URL}/${categoryId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(categoryData),
  })

  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.message || 'Failed to update category')
  }

  return response.json()
}

export async function deleteCategory(token, categoryId) {
  const response = await fetch(`${API_URL}/${categoryId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.message || 'Failed to delete category')
  }

  return response.json()
}
