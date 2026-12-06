import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from 'lucide-react'

import { addItem, setCart } from '../features/cart/cartSlice'
import { getProducts } from '../api/productApi'
import { getCategories } from '../api/categoryApi'
import { addToCart } from '../api/cartApi'
import { getStoredToken } from '../api/authApi'

import ProductCard from '../components/ProductCard'

function HomePage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  const [isAutoPlayEnabled, setIsAutoPlayEnabled] = useState(true)
  const [isCarouselHovered, setIsCarouselHovered] = useState(false)
  const [isCarouselFocused, setIsCarouselFocused] = useState(false)

  const [isPageVisible, setIsPageVisible] = useState(() => !document.hidden)

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const [isManualInteraction, setIsManualInteraction] = useState(false)

  const [loading, setLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  const [error, setError] = useState('')
  const [categoriesError, setCategoriesError] = useState('')

  const dispatch = useDispatch()

  const featuredProductsRef = useRef(null)
  const manualInteractionTimeoutRef = useRef(null)

  const featuredProducts = products.slice(0, 8)

  function pauseAutoPlayTemporarily() {
    setIsManualInteraction(true)

    if (manualInteractionTimeoutRef.current) {
      clearTimeout(manualInteractionTimeoutRef.current)
    }

    manualInteractionTimeoutRef.current = setTimeout(() => {
      setIsManualInteraction(false)
      manualInteractionTimeoutRef.current = null
    }, 5000)
  }

  const scrollFeaturedProducts = useCallback(
    (direction, manual = true) => {
      const carousel = featuredProductsRef.current

      if (!carousel) return

      if (manual) {
        pauseAutoPlayTemporarily()
      }

      const firstItem = carousel.querySelector('.home-featured__item')
      const secondItem = firstItem?.nextElementSibling

      if (!firstItem) return

      const step = secondItem
        ? secondItem.offsetLeft - firstItem.offsetLeft
        : firstItem.getBoundingClientRect().width

      const atStart = carousel.scrollLeft <= 2
      const atEnd =
        carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 2

      const behavior = prefersReducedMotion ? 'auto' : 'smooth'

      if (direction > 0 && atEnd) {
        carousel.scrollTo({ left: 0, behavior })
        return
      }

      if (direction < 0 && atStart) {
        carousel.scrollTo({
          left: carousel.scrollWidth,
          behavior,
        })
        return
      }

      carousel.scrollBy({
        left: direction * step,
        behavior,
      })
    },
    [prefersReducedMotion],
  )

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
      dispatch(setCart(serverCart.items || []))
    } catch (error) {
      console.error('Failed to add item to cart:', error)
    }
  }

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts()
        setProducts(data)
      } catch (error) {
        console.error('Failed to load home page products:', error)
        setError('Unable to load products. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories()
        setCategories(data)
      } catch (error) {
        console.error('Failed to load categories:', error)
        setCategoriesError('Unable to load categories.')
      } finally {
        setCategoriesLoading(false)
      }
    }

    loadCategories()
  }, [])

  // Synchronize browser visibility and motion preferences.
  useEffect(() => {
    function handleVisibilityChange() {
      setIsPageVisible(!document.hidden)
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    function handleMotionPreferenceChange(event) {
      setPrefersReducedMotion(event.matches)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    motionQuery.addEventListener('change', handleMotionPreferenceChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)

      motionQuery.removeEventListener('change', handleMotionPreferenceChange)
    }
  }, [])

  // Automatically advance the carousel every five seconds.
  useEffect(() => {
    if (
      !isAutoPlayEnabled ||
      isCarouselHovered ||
      isCarouselFocused ||
      !isPageVisible ||
      prefersReducedMotion ||
      isManualInteraction ||
      featuredProducts.length < 2
    ) {
      return
    }

    const interval = setInterval(() => {
      scrollFeaturedProducts(1, false)
    }, 5000)

    return () => clearInterval(interval)
  }, [
    isAutoPlayEnabled,
    isCarouselHovered,
    isCarouselFocused,
    isPageVisible,
    prefersReducedMotion,
    isManualInteraction,
    featuredProducts.length,
    scrollFeaturedProducts,
  ])

  // Clear the manual-interaction timeout when the component unmounts.
  useEffect(() => {
    return () => {
      if (manualInteractionTimeoutRef.current) {
        clearTimeout(manualInteractionTimeoutRef.current)
      }
    }
  }, [])

  return (
    <main className='page-container'>
      {/* Hero */}
      <section className='home-hero'>
        <div className='home-hero__content'>
          <span className='home-hero__eyebrow'>Welcome to Our Store</span>

          <h1>Everything You Need. All in One Place.</h1>

          <p>
            Discover electronics, fashion, home essentials, beauty, sports and
            more — all in one convenient shopping destination.
          </p>

          <Link to='/products' className='home-hero__button'>
            Explore Products
          </Link>
        </div>

        <div className='home-hero__visual' aria-hidden='true'>
          {/* Our custom shopping illustration will go here */}
        </div>
      </section>

      {/* Shop by Category */}
      <section className='home-categories'>
        <div className='home-section-header'>
          <div className='home-section-header__content'>
            <span className='home-section-eyebrow'>Browse our store</span>
            <h2>Shop by Category</h2>
            <p>
              Explore our collections and find everything you need, all in one
              place.
            </p>
          </div>
        </div>

        {categoriesLoading && <p>Loading categories...</p>}

        {categoriesError && <p className='home-error'>{categoriesError}</p>}

        {!categoriesLoading && !categoriesError && categories.length === 0 && (
          <p>No categories are currently available.</p>
        )}

        {!categoriesLoading && !categoriesError && categories.length > 0 && (
          <div className='home-categories__grid'>
            {categories.map((category) => (
              <Link
                key={category._id}
                to={`/products?category=${category._id}`}
                className='home-category-card'
              >
                <div className='home-category-card__image'>
                  {category.imageUrl ? (
                    <img
                      src={category.imageUrl}
                      alt={category.name}
                      loading='lazy'
                    />
                  ) : (
                    <div className='home-category-card__image-placeholder'>
                      Image coming soon
                    </div>
                  )}
                </div>

                <div className='home-category-card__content'>
                  <h3>{category.name}</h3>
                  <p>{category.description || 'Explore this category'}</p>
                </div>

                <ArrowRight size={20} />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className='home-featured'>
        <div className='home-section-header'>
          <div className='home-section-header__content'>
            <span className='home-section-eyebrow'>Handpicked for you</span>
            <h2>Featured Products</h2>
            <p>
              Explore selected products from across our collections and discover
              something you'll love.
            </p>
          </div>

          <Link to='/products' className='home-section-link'>
            View All Products
            <ArrowRight size={18} />
          </Link>
        </div>

        {loading && <p>Loading featured products...</p>}

        {error && <p className='home-error'>{error}</p>}

        {!loading && !error && products.length === 0 && (
          <p>No products are currently available.</p>
        )}

        {!loading && !error && featuredProducts.length > 0 && (
          <div
            className='home-featured__carousel-wrapper'
            onMouseEnter={() => setIsCarouselHovered(true)}
            onMouseLeave={() => setIsCarouselHovered(false)}
          >
            <button
              type='button'
              className='home-featured__control'
              aria-label={
                isAutoPlayEnabled
                  ? 'Pause featured products autoplay'
                  : 'Play featured products autoplay'
              }
              aria-pressed={isAutoPlayEnabled}
              onClick={() => setIsAutoPlayEnabled((current) => !current)}
            >
              {isAutoPlayEnabled ? <Pause size={18} /> : <Play size={18} />}
            </button>

            <button
              type='button'
              className='home-featured__control'
              aria-label='Scroll to previous featured products'
              onClick={() => scrollFeaturedProducts(-1)}
            >
              <ChevronLeft size={22} />
            </button>

            <div
              className='home-featured__carousel'
              ref={featuredProductsRef}
              role='region'
              aria-label='Featured products'
              tabIndex={0}
              onFocus={() => setIsCarouselFocused(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setIsCarouselFocused(false)
                }
              }}
            >
              {featuredProducts.map((product) => (
                <div className='home-featured__item' key={product._id}>
                  <ProductCard
                    product={product}
                    onAddToCart={handleAddToCart}
                  />
                </div>
              ))}
            </div>

            <button
              type='button'
              className='home-featured__control'
              aria-label='Scroll to next featured products'
              onClick={() => scrollFeaturedProducts(1)}
            >
              <ChevronRight size={22} />
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

export default HomePage
