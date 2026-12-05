import { useState, useEffect, useRef } from 'react'
import { getCategories } from '../api/categoryApi'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  UserRound,
  ShoppingCart,
} from 'lucide-react'

function Navbar() {
  const token = useSelector((state) => state.auth.token)
  const user = useSelector((state) => state.auth.user)
  const cartItems = useSelector((state) => state.cart.items)

  const navigate = useNavigate()
  const location = useLocation()

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [categories, setCategories] = useState([])
  const [menuOpen, setMenuOpen] = useState(false)

  const departmentsRef = useRef(null)

  const [departmentScroll, setDepartmentScroll] = useState({
    left: false,
    right: false,
  })

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  const currentCategory = new URLSearchParams(location.search).get('category')

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories()
        setCategories(data)
      } catch (error) {
        console.error('Failed to load navbar categories:', error)
      }
    }

    loadCategories()
  }, [])

  useEffect(() => {
    const element = departmentsRef.current

    if (!element) return

    function updateScrollState() {
      setDepartmentScroll({
        left: element.scrollLeft > 1,
        right:
          element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
      })
    }

    updateScrollState()

    element.addEventListener('scroll', updateScrollState)
    window.addEventListener('resize', updateScrollState)

    return () => {
      element.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [categories.length])

  function scrollDepartments(direction) {
    departmentsRef.current?.scrollBy({
      left: direction * 240,
      behavior: 'smooth',
    })
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  function handleSearch(event) {
    event.preventDefault()

    const trimmedSearch = searchTerm.trim()
    const params = new URLSearchParams()

    if (trimmedSearch) {
      params.set('search', trimmedSearch)
    }

    if (selectedCategory) {
      params.set('category', selectedCategory)
    }

    navigate(`/products?${params.toString()}`)

    setSearchTerm('')
    closeMenu()
  }

  return (
    <nav className='navbar'>
      <div className='navbar__top'>
        <NavLink
          to='/'
          onClick={closeMenu}
          className='navbar__brand'
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
          }}
        >
          <svg
            xmlns='http://www.w3.org/2000/svg'
            viewBox='0 0 64 64'
            width='28'
            height='28'
            aria-hidden='true'
          >
            <rect width='64' height='64' rx='14' fill='#2563eb' />
            <path d='M16 24h32l-3 29H19l-3-29Z' fill='white' />
            <path
              d='M24 25v-6a8 8 0 0 1 16 0v6'
              fill='none'
              stroke='white'
              strokeWidth='4'
              strokeLinecap='round'
            />
          </svg>
          <span>Our Store</span>
        </NavLink>

        <form className='navbar__search' onSubmit={handleSearch}>
          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            aria-label='Select product category'
          >
            <option value=''>All Categories</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>

          <input
            type='search'
            placeholder='Search products...'
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            aria-label='Search products'
          />

          <button type='submit' aria-label='Submit search'>
            Search
          </button>
        </form>

        <button
          className='navbar__toggle'
          type='button'
          aria-label={
            menuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={menuOpen}
          aria-controls='navbar-links'
          onClick={() => setMenuOpen((previous) => !previous)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <ul
          id='navbar-links'
          className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}
        >
          <li>
            <NavLink
              to='/'
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={closeMenu}
            >
              Home
            </NavLink>
          </li>

          <li>
            <NavLink
              to='/products'
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={closeMenu}
            >
              Products
            </NavLink>
          </li>

          <li>
            <NavLink
              to='/cart'
              className={({ isActive }) => (isActive ? 'active' : '')}
              onClick={closeMenu}
            >
              <ShoppingCart size={17} />
              Cart ({cartCount})
            </NavLink>
          </li>

          {token && (
            <>
              <li>
                <NavLink
                  to='/profile'
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={closeMenu}
                >
                  <UserRound size={17} />
                  My Account
                </NavLink>
              </li>{' '}
              <li>
                <NavLink
                  to='/checkout'
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={closeMenu}
                >
                  Checkout
                </NavLink>
              </li>
              <li>
                <NavLink
                  to='/orders'
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={closeMenu}
                >
                  My Orders
                </NavLink>
              </li>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <li>
                <NavLink
                  to='/admin/orders'
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={closeMenu}
                >
                  Admin Orders
                </NavLink>
              </li>

              <li>
                <NavLink
                  to='/admin/products'
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={closeMenu}
                >
                  Admin Products
                </NavLink>
              </li>
            </>
          )}

          {!token ? (
            <>
              <li>
                <NavLink
                  to='/login'
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={closeMenu}
                >
                  Login
                </NavLink>
              </li>

              <li>
                <NavLink
                  to='/register'
                  className={({ isActive }) => (isActive ? 'active' : '')}
                  onClick={closeMenu}
                >
                  Register
                </NavLink>
              </li>
            </>
          ) : (
            <li>
              <NavLink
                to='/logout'
                className={({ isActive }) => (isActive ? 'active' : '')}
                onClick={closeMenu}
              >
                Logout
              </NavLink>
            </li>
          )}
        </ul>
      </div>

      <div className='navbar__departments-wrapper'>
        {departmentScroll.left && (
          <button
            type='button'
            className='navbar__departments-arrow navbar__departments-arrow--left'
            aria-label='Scroll to previous departments'
            onClick={() => scrollDepartments(-1)}
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div
          className='navbar__departments'
          ref={departmentsRef}
          aria-label='Shop by department'
          role='region'
          tabIndex={0}
        >
          <NavLink
            to='/products'
            className={() =>
              location.pathname === '/products' && !currentCategory
                ? 'active'
                : ''
            }
            onClick={closeMenu}
          >
            All Departments
          </NavLink>

          {categories.map((category) => (
            <NavLink
              key={category._id}
              to={`/products?category=${category._id}`}
              className={() =>
                location.pathname === '/products' &&
                currentCategory === category._id
                  ? 'active'
                  : ''
              }
              onClick={closeMenu}
            >
              {category.name}
            </NavLink>
          ))}
        </div>

        {departmentScroll.right && (
          <button
            type='button'
            className='navbar__departments-arrow navbar__departments-arrow--right'
            aria-label='Scroll to more departments'
            onClick={() => scrollDepartments(1)}
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>
    </nav>
  )
}

export default Navbar
