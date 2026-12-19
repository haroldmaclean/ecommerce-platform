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
  Search,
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

  const [adminMenuOpen, setAdminMenuOpen] = useState(false)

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
      const { scrollLeft, clientWidth, scrollWidth } = element

      setDepartmentScroll({
        left: scrollLeft > 1,
        right: scrollLeft + clientWidth < scrollWidth - 1,
      })
    }

    updateScrollState()

    const resizeObserver = new ResizeObserver(updateScrollState)

    resizeObserver.observe(element)

    element.addEventListener('scroll', updateScrollState)
    window.addEventListener('resize', updateScrollState)

    return () => {
      resizeObserver.disconnect()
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
    setAdminMenuOpen(false)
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
        <NavLink to='/' onClick={closeMenu} className='navbar__brand'>
          <img
            src='/our-store-logo.png'
            alt='Our Store'
            className='navbar__brand-logo'
          />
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

          <div className='navbar__search-input'>
            <Search size={18} aria-hidden='true' />

            <input
              type='search'
              placeholder='Search products...'
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label='Search products'
            />
          </div>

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
            <li className='navbar__admin-menu'>
              <button
                type='button'
                className='navbar__admin-toggle'
                aria-expanded={adminMenuOpen}
                aria-controls='navbar-admin-links'
                onClick={() => setAdminMenuOpen((previous) => !previous)}
              >
                Admin
                <ChevronRight
                  size={16}
                  className={adminMenuOpen ? 'navbar__admin-chevron--open' : ''}
                />
              </button>

              <ul
                id='navbar-admin-links'
                className={`navbar__admin-links ${
                  adminMenuOpen ? 'navbar__admin-links--open' : ''
                }`}
              >
                <li>
                  <NavLink to='/admin/orders' onClick={closeMenu}>
                    Admin Orders
                  </NavLink>
                </li>

                <li>
                  <NavLink to='/admin/products' onClick={closeMenu}>
                    Admin Products
                  </NavLink>
                </li>

                <li>
                  <NavLink to='/admin/categories' onClick={closeMenu}>
                    Admin Categories
                  </NavLink>
                </li>
              </ul>
            </li>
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
        <button
          type='button'
          className={`navbar__departments-arrow navbar__departments-arrow--left ${
            departmentScroll.left ? '' : 'is-hidden'
          }`}
          aria-label='Scroll to previous departments'
          aria-hidden={!departmentScroll.left}
          tabIndex={departmentScroll.left ? 0 : -1}
          disabled={!departmentScroll.left}
          onClick={() => scrollDepartments(-1)}
        >
          <ChevronLeft size={22} />
        </button>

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

        <button
          type='button'
          className={`navbar__departments-arrow navbar__departments-arrow--right ${
            departmentScroll.right ? '' : 'is-hidden'
          }`}
          aria-label='Scroll to more departments'
          aria-hidden={!departmentScroll.right}
          tabIndex={departmentScroll.right ? 0 : -1}
          disabled={!departmentScroll.right}
          onClick={() => scrollDepartments(1)}
        >
          <ChevronRight size={22} />
        </button>
      </div>
    </nav>
  )
}

export default Navbar
