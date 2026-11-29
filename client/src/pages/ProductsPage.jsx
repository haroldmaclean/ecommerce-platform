import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { useDispatch } from 'react-redux'
import { addItem, setCart } from '../features/cart/cartSlice'

import { getProducts } from '../api/productApi'
import { addToCart } from '../api/cartApi'
import { getStoredToken } from '../api/authApi'

import ProductCard from '../components/ProductCard'

import { getCategories } from '../api/categoryApi'

function ProductsPage() {
  const [products, setProducts] = useState([])

  const [searchParams, setSearchParams] = useSearchParams()

  const selectedCategory = searchParams.get('category')

  const searchTerm = searchParams.get('search') || ''

  const [categories, setCategories] = useState([])

  const dispatch = useDispatch()

  async function handleAddToCart(product) {
    const storedToken = getStoredToken()

    // Anonymous user
    if (!storedToken) {
      dispatch(addItem(product))
      return
    }

    // Authenticated user
    try {
      const serverCart = await addToCart(storedToken, product._id, 1)

      console.log('Authenticated server cart:', serverCart)

      console.log('Items going into Redux:', serverCart.items)

      dispatch(setCart(serverCart.items || []))
    } catch (error) {
      console.error('Failed to add item to cart:', error)
    }
  }

  useEffect(() => {
    async function loadProducts() {
      const data = await getProducts()

      setProducts(data)
    }

    loadProducts()
  }, [])

  useEffect(() => {
    async function loadCategories() {
      const data = await getCategories()
      setCategories(data)
    }

    loadCategories()
  }, [])

  const filteredProducts = products.filter((product) => {
  const matchesCategory = selectedCategory
    ? product.category?._id === selectedCategory
    : true

  const searchText = searchTerm.toLowerCase().trim()

  const matchesSearch = searchText
    ? product.name.toLowerCase().includes(searchText) ||
      product.description?.toLowerCase().includes(searchText)
    : true

  return matchesCategory && matchesSearch
})

  const selectedCategoryName = categories.find(
    (category) => category._id === selectedCategory,
  )?.name

  return (
    <main className='page-container'>
      <h1>{selectedCategoryName || 'Our Products'}</h1>
      {selectedCategory && (
        <button onClick={() => setSearchParams({})}>View All Products</button>
      )}

      <p>Total products: {filteredProducts.length}</p>

      {filteredProducts.length === 0 ? (
  <div className='products-empty'>
    <h2>No products found</h2>
    <p>
      Try another search term or browse our available products.
    </p>

    <button onClick={() => setSearchParams({})}>
      View All Products
    </button>
  </div>
) : (
  <div className='products-grid'>
    {filteredProducts.map((product) => (
      <div key={product._id}>
        <ProductCard
          product={product}
          onAddToCart={handleAddToCart}
        />
      </div>
    ))}
  </div>
)}
    </main>
  )
}

export default ProductsPage
