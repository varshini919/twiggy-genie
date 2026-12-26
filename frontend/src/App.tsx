
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

type Message = {
  role: 'user' | 'assistant'
  text: string
}

type UserProfile = {
  id: string
  name: string
  email: string
  role: 'customer' | 'admin'
  diet?: string
  allergens?: string[]
  city?: string
  budget?: number
}

type CartItem = {
  cart_item_id: string
  dish_id: string
  dish_name: string
  price: number
  quantity: number
  subtotal: number
}

type CartData = {
  items: CartItem[]
  total_items: number
  total_amount: number
}

type MenuDish = {
  id: number
  source_id: string
  name: string
  description: string | null
  price: number
  available: boolean
  veg_type: string
  prep_minutes: number
  spice_level: number
  rating: number
}

type Restaurant = {
  id: number
  source_id: string
  name: string
  city: string
  cuisine: string
  rating: number
  is_open: boolean
}

type RestaurantMenu = {
  restaurant: {
    id: string
    name: string
    city: string
    cuisine: string
    rating: number
    is_open: boolean
  }
  menu_count: number
  menu: MenuDish[]
}

type OrderItem = {
  dish_name: string
  quantity: number
  unit_price: number
}

type Order = {
  order_id: string
  restaurant: string
  city: string
  items: OrderItem[]
  total_amount: number
  status: string
  delivery_address?: string | null
  created_at: string
}
type AdminStats = {
  total_customers: number
  total_orders: number
  total_restaurants: number
  total_revenue: number
}

type AdminCustomer = {
  id: string
  name: string
  email: string
  phone?: string
  city?: string
  diet?: string
  budget?: number
  created_at?: string
}

type AdminOrder = {
  order_id: string
  customer_name: string
  customer_email: string
  restaurant: string
  city: string
  total_amount: number
  status: string
  delivery_address?: string
  created_at: string
}

type AdminRestaurant = {
  id: number
  name: string
  city: string
  cuisine?: string
  rating?: number
  is_open?: boolean
}

const categories = [
  { name: 'All', image: '' },
  { name: 'South Indian', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=200' },
  { name: 'North Indian', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=200' },
  { name: 'Chinese', image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=200' },
  { name: 'Italian', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200' },
  { name: 'Fast Food', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200' },
  { name: 'Healthy', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200' },
  { name: 'Desserts', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=200' },
  { name: 'Beverages', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200' },
]

const getRestaurantImage = (cuisine: string) => {
  const value = cuisine.toLowerCase()

  if (value.includes('south indian')) return 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700'
  if (value.includes('north indian')) return 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=700'
  if (value.includes('chinese')) return 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700'
  if (value.includes('italian')) return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700'
  if (value.includes('fast food')) return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700'

  return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700'
}

function App() {
  const [token, setToken] = useState('')
  const [profile, setProfile] = useState<UserProfile | null>(null)

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'admin'>('login')
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authMessage, setAuthMessage] = useState('')
  const [authError, setAuthError] = useState('')

  const [diet, setDiet] = useState('veg')
  const [allergens, setAllergens] = useState('')
  const [city, setCity] = useState('Bengaluru')
  const [budget, setBudget] = useState('500')

  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([])

  const [cart, setCart] = useState<CartData>({
    items: [],
    total_items: 0,
    total_amount: 0,
  })

  const [showCartReview, setShowCartReview] = useState(false)
  const [showOrders, setShowOrders] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState('')
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null)
  const [orderActionLoading, setOrderActionLoading] = useState('')

  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [restaurantsLoading, setRestaurantsLoading] = useState(false)
// Admin dashboard data
const [adminStats, setAdminStats] = useState<AdminStats | null>(null)
const [adminCustomers, setAdminCustomers] = useState<AdminCustomer[]>([])
const [adminOrders, setAdminOrders] = useState<AdminOrder[]>([])
const [adminRestaurants, setAdminRestaurants] = useState<AdminRestaurant[]>([])
const [adminLoading, setAdminLoading] = useState(false)
const [adminError, setAdminError] = useState('')

  const [expandedRestaurant, setExpandedRestaurant] = useState<string | null>(null)
  const [restaurantMenu, setRestaurantMenu] = useState<RestaurantMenu | null>(null)
  const [menuLoading, setMenuLoading] = useState(false)
  const [menuError, setMenuError] = useState('')
  const [showFullMenu, setShowFullMenu] = useState(false)
  const [addingDish, setAddingDish] = useState('')

  // Load restaurants for the selected city.
  useEffect(() => {
    const fetchRestaurants = async () => {
      setRestaurantsLoading(true)

      try {
        const response = await fetch(
          `${API_URL}/api/restaurants?city=${encodeURIComponent(city)}&is_open=true`
        )
        const data = await response.json()

        if (!response.ok) throw new Error(data.error || 'Could not load restaurants')

        setRestaurants(data.restaurants || [])
      } catch (err) {
        console.error('Restaurant fetch error:', err)
        setRestaurants([])
      } finally {
        setRestaurantsLoading(false)
      }
    }

    if (city.trim()) fetchRestaurants()
  }, [city])

  const refreshCart = async (authToken: string = token) => {
    if (!authToken) return

    try {
      const response = await fetch(`${API_URL}/api/cart`, {
        headers: { Authorization: `Bearer ${authToken}` },
      })

      if (!response.ok) throw new Error('Could not load cart')

      const data = await response.json()

      setCart({
        items: data.items || [],
        total_items: data.total_items || 0,
        total_amount: data.total_amount || 0,
      })
    } catch (err) {
      console.error('Cart refresh error:', err)
    }
  }

  const fetchOrders = async (authToken: string = token) => {
    if (!authToken) return

    setOrdersLoading(true)
    setOrdersError('')

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        headers: { Authorization: `Bearer ${authToken}` },
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Could not load orders')

      setOrders(data.orders || [])
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Could not load orders.')
    } finally {
      setOrdersLoading(false)
    }
  }

  const trackOrder = async (orderId: string) => {
    if (!token) return

    setOrderActionLoading(orderId)
    setOrdersError('')

    try {
      const response = await fetch(`${API_URL}/api/orders/track/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Could not track order')

      setTrackingOrder(data as Order)
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Could not track order.')
    } finally {
      setOrderActionLoading('')
    }
  }

  const cancelOrder = async (orderId: string) => {
    if (!token) return

    if (!window.confirm('Are you sure you want to cancel this order?')) return

    setOrderActionLoading(orderId)
    setOrdersError('')

    try {
      const response = await fetch(`${API_URL}/api/orders/cancel/${orderId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Could not cancel order')

      setTrackingOrder(null)
      await fetchOrders(token)
      alert('Your order has been cancelled successfully.')
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'Could not cancel order.')
    } finally {
      setOrderActionLoading('')
    }
  }

  const openOrders = async () => {
    setShowCartReview(false)
    setShowOrders(true)
    setShowFullMenu(false)
    setTrackingOrder(null)
    await fetchOrders(token)
  }

  useEffect(() => {
    if (token && profile?.role === 'customer') {
      refreshCart(token)
    } else {
      setCart({ items: [], total_items: 0, total_amount: 0 })
      setOrders([])
    }
  }, [token, profile])
  // Load admin dashboard data
useEffect(() => {
  if (!token || profile?.role !== 'admin') {
    setAdminStats(null)
    setAdminCustomers([])
    setAdminOrders([])
    setAdminRestaurants([])
    return
  }

  const fetchAdminData = async () => {
    setAdminLoading(true)
    setAdminError('')

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      }

      const endpoints = [
        `${API_URL}/api/admin/dashboard`,
        `${API_URL}/api/admin/customers`,
        `${API_URL}/api/admin/orders`,
        `${API_URL}/api/admin/restaurants`,
      ]

      const responses = await Promise.all(
        endpoints.map(url => fetch(url, { headers }))
      )

      const results = await Promise.all(
        responses.map(async response => {
          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.error || 'Could not load admin data.')
          }

          return data
        })
      )

      setAdminStats(results[0])
      setAdminCustomers(results[1].customers || [])
      setAdminOrders(results[2].orders || [])
      setAdminRestaurants(results[3].restaurants || [])
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Could not load admin dashboard.'
      )
    } finally {
      setAdminLoading(false)
    }
  }

  fetchAdminData()
}, [token, profile])

  const fetchRestaurantMenu = async (restaurant: Restaurant) => {
    setExpandedRestaurant(restaurant.source_id)
    setRestaurantMenu(null)
    setMenuError('')
    setShowFullMenu(false)
    setMenuLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/menu/${restaurant.source_id}`)
      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Could not load this menu')

      setRestaurantMenu(data as RestaurantMenu)
    } catch (err) {
      setMenuError(err instanceof Error ? err.message : 'Could not load restaurant menu.')
    } finally {
      setMenuLoading(false)
    }
  }

  const addDishToCart = async (dish: MenuDish) => {
    if (!token) {
      setMenuError('Please log in before adding items to your cart.')
      return
    }

    if (!dish.available) {
      setMenuError('Sorry, this dish is currently unavailable.')
      return
    }

    setAddingDish(dish.source_id)
    setMenuError('')

    try {
      const response = await fetch(`${API_URL}/api/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          dish_id: dish.source_id,
          quantity: 1,
        }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Could not add this dish to your cart.')

      await refreshCart(token)
    } catch (err) {
      setMenuError(err instanceof Error ? err.message : 'Could not add this dish.')
    } finally {
      setAddingDish('')
    }
  }

  // Register a new customer account.
  const registerCustomer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAuthError('')
    setAuthMessage('')
    setAuthLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
          diet,
          allergens: allergens.split(',').map(item => item.trim()).filter(Boolean),
          city,
          budget: Number(budget),
        }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Registration failed.')

      setAuthMessage(
        data.message || 'Registration successful. Please verify your email before logging in.'
      )
      setAuthMode('login')
      setAuthPassword('')
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Registration failed.')
    } finally {
      setAuthLoading(false)
    }
  }

  // Customer and admin login.
  const loginUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAuthError('')
    setAuthMessage('')
    setAuthLoading(true)

    try {
      const endpoint = authMode === 'admin'
        ? '/api/auth/admin/login'
        : '/api/auth/login'

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
        }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Login failed.')

      if (!data.token || !data.profile) {
        throw new Error('The server did not return your login details.')
      }

      setToken(data.token)
      setProfile(data.profile)
      setCity(data.profile.city || 'Bengaluru')
      setBudget(String(data.profile.budget || 500))
      setDiet(data.profile.diet || 'veg')
      setAuthPassword('')
      setMessages([
        {
          role: 'assistant',
          text: `Hello ${data.profile.name}! I'm Twiggy Genie, your personal food ordering assistant. 🐥 What would you like to eat today?`,
        },
      ])

      setShowCartReview(false)
      setShowOrders(false)
      setShowFullMenu(false)
      setAuthError('')
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setAuthLoading(false)
    }
  }

  const logout = async () => {
    try {
      if (token) {
        await fetch(`${API_URL}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
      }
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      setToken('')
      setProfile(null)
      setMessages([])
      setShowCartReview(false)
      setShowOrders(false)
      setShowFullMenu(false)
      setOrders([])
      setTrackingOrder(null)
      setCart({ items: [], total_items: 0, total_amount: 0 })
      setAuthMode('login')
      setAuthEmail('')
      setAuthPassword('')
      setAuthMessage('You have been logged out.')
    }
  }

  const sendMessage = async (text?: string) => {
    const userMessage = (text || message).trim()

    if (!userMessage || loading || !token) return

    setMessage('')
    setError('')
    setMessages(previous => [...previous, { role: 'user', text: userMessage }])
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: userMessage }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Twiggy Genie could not respond.')

      setMessages(previous => [
        ...previous,
        { role: 'assistant', text: data.reply || 'Sorry, I could not generate a response.' },
      ])

      await refreshCart(token)
      await fetchOrders(token)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (searchTerm.trim()) {
      setShowCartReview(false)
      setShowOrders(false)
      setShowFullMenu(false)
      sendMessage(`Find ${searchTerm.trim()} restaurants or dishes in ${city}`)
    }
  }

  const chooseCategory = (category: string) => {
    setActiveCategory(category)

    if (category !== 'All') {
      setShowCartReview(false)
      setShowOrders(false)
      setShowFullMenu(false)
      sendMessage(`Show me ${category} restaurants and food options in ${city}`)
    }
  }

  const openCartReview = async () => {
    setShowOrders(false)
    setShowFullMenu(false)
    setTrackingOrder(null)
    await refreshCart(token)
    setShowCartReview(true)
  }

  const goHome = () => {
    setShowCartReview(false)
    setShowOrders(false)
    setShowFullMenu(false)
    setTrackingOrder(null)
  }

  const openFullMenu = () => {
    if (restaurantMenu) {
      setShowFullMenu(true)
      setShowCartReview(false)
      setShowOrders(false)
    }
  }

  // LOGIN / REGISTRATION SCREEN
  if (!token) {
    return (
      <main className="app">
        <header className="navbar">
          <div className="brand">
            <span className="brand-mascot">🐥</span>
            <span className="brand-name">Twiggy <b>Genie</b></span>
          </div>
          <span className="nav-tag">YOUR AI FOOD BUDDY</span>
        </header>

        <section className="setup-section">
          <div className="setup-content">
            <div className="welcome-mascot">
              <span className="chef-hat">👨‍🍳</span>
              <span className="chick">🐥</span>
            </div>

            <p className="eyebrow">WELCOME TO TWIGGY GENIE</p>
            <h1>Good food, <span>good mood!</span></h1>
            <p className="subtitle">
              Discover restaurants, explore delicious menus and order food with AI.
            </p>

            <div className="profile-form">
              <h2>
                {authMode === 'register'
                  ? 'Create Your Account'
                  : authMode === 'admin'
                    ? 'Administrator Login'
                    : 'Welcome Back!'}
              </h2>

              <p className="form-description">
                {authMode === 'register'
                  ? 'Create your personal Twiggy Genie account.'
                  : authMode === 'admin'
                    ? 'Sign in using your administrator credentials.'
                    : 'Log in to continue your food journey.'}
              </p>

              <div className="auth-tabs">
                <button
                  type="button"
                  className={authMode === 'login' ? 'active' : ''}
                  onClick={() => {
                    setAuthMode('login')
                    setAuthError('')
                    setAuthMessage('')
                  }}
                >
                  Customer Login
                </button>

                <button
                  type="button"
                  className={authMode === 'register' ? 'active' : ''}
                  onClick={() => {
                    setAuthMode('register')
                    setAuthError('')
                    setAuthMessage('')
                  }}
                >
                  Register
                </button>

                <button
                  type="button"
                  className={authMode === 'admin' ? 'active' : ''}
                  onClick={() => {
                    setAuthMode('admin')
                    setAuthError('')
                    setAuthMessage('')
                  }}
                >
                  Admin
                </button>
              </div>

              <form onSubmit={authMode === 'register' ? registerCustomer : loginUser}>
                {authMode === 'register' && (
                  <>
                    <label htmlFor="authName">Full name</label>
                    <input
                      id="authName"
                      type="text"
                      placeholder="Enter your full name"
                      value={authName}
                      onChange={e => setAuthName(e.target.value)}
                      required
                    />
                  </>
                )}

                <label htmlFor="authEmail">Email address</label>
                <input
                  id="authEmail"
                  type="email"
                  placeholder="Enter your email"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  required
                />

                <label htmlFor="authPassword">Password</label>
                <input
                  id="authPassword"
                  type="password"
                  placeholder="Enter your password"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  minLength={8}
                  required
                />

                {authMode === 'register' && (
                  <>
                    <label htmlFor="diet">Food preference</label>
                    <select
                      id="diet"
                      value={diet}
                      onChange={e => setDiet(e.target.value)}
                    >
                      <option value="veg">Vegetarian</option>
                      <option value="jain">Jain</option>
                      <option value="eggetarian">Eggetarian</option>
                      <option value="nonveg">Non-vegetarian</option>
                    </select>

                    <label htmlFor="allergens">
                      Allergies <span className="optional">(optional)</span>
                    </label>
                    <input
                      id="allergens"
                      type="text"
                      placeholder="Example: peanuts, dairy"
                      value={allergens}
                      onChange={e => setAllergens(e.target.value)}
                    />

                    <label htmlFor="city">Your city</label>
                    <input
                      id="city"
                      type="text"
                      placeholder="Enter your city"
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      required
                    />

                    <label htmlFor="budget">Food budget (₹)</label>
                    <input
                      id="budget"
                      type="number"
                      min="1"
                      value={budget}
                      onChange={e => setBudget(e.target.value)}
                      required
                    />
                  </>
                )}

                {authError && <p className="error-message">{authError}</p>}
                {authMessage && <p className="success-message">{authMessage}</p>}

                <button
                  className="primary-button"
                  type="submit"
                  disabled={authLoading}
                >
                  {authLoading
                    ? 'Please wait...'
                    : authMode === 'register'
                      ? 'Create Account →'
                      : authMode === 'admin'
                        ? 'Login as Admin →'
                        : 'Login →'}
                </button>
              </form>

              {authMode !== 'register' && (
                <p className="privacy-note">
                  New to Twiggy Genie? Select Register to create your account.
                </p>
              )}
            </div>
          </div>
        </section>

        <footer className="footer">Made with 💜 by Twiggy Genie</footer>
      </main>
    )
  }

  // ADMIN DASHBOARD
  // ADMIN DASHBOARD
if (profile?.role === 'admin') {
  return (
    <main className="app">
      <div className="dashboard">
        <aside className="sidebar">
          <div>
            <div className="sidebar-brand">
              <div className="sidebar-mascot">🐥</div>
              <div className="sidebar-brand-name">
                Twiggy <span>Genie</span>
              </div>
            </div>

            <nav className="nav-menu">
              <button className="nav-item active">
                <span className="nav-icon">▦</span>
                Admin Dashboard
              </button>

              <button className="nav-item" onClick={logout}>
                <span className="nav-icon">↪</span>
                Logout
              </button>
            </nav>
          </div>

          <div className="sidebar-footer">
            <p>Admin<br /><strong>Control Panel</strong></p>
            <span>Twiggy Genie Management</span>
          </div>
        </aside>

        <div className="main-content">
          <header className="top-header">
            <div className="greeting">
              <h1>Welcome, {profile.name}! 👋</h1>
              <p>Administrator dashboard · {profile.email}</p>
            </div>

            <button className="primary-button" onClick={logout}>
              Logout
            </button>
          </header>

          <section className="admin-dashboard">
            <p className="eyebrow">ADMINISTRATION</p>
            <h2>Admin Dashboard ⚙️</h2>
            <p>Manage and monitor your Twiggy Genie platform.</p>

            {adminLoading && (
              <p>Loading admin dashboard...</p>
            )}

            {adminError && (
              <p className="error-message">{adminError}</p>
            )}

            <div className="admin-stats-grid">
              <article className="admin-stat-card">
                <span>👥</span>
                <h3>Total Customers</h3>
                <strong>
                  {adminStats?.total_customers ?? 0}
                </strong>
              </article>

              <article className="admin-stat-card">
                <span>🧾</span>
                <h3>Total Orders</h3>
                <strong>
                  {adminStats?.total_orders ?? 0}
                </strong>
              </article>

              <article className="admin-stat-card">
                <span>🍽️</span>
                <h3>Total Restaurants</h3>
                <strong>
                  {adminStats?.total_restaurants ?? 0}
                </strong>
              </article>

              <article className="admin-stat-card">
                <span>💰</span>
                <h3>Total Revenue</h3>
                <strong>
                  ₹{Number(adminStats?.total_revenue ?? 0).toFixed(2)}
                </strong>
              </article>
            </div>

            <div className="admin-welcome-card">
              <h3>Administrator Account</h3>
              <p><strong>Name:</strong> {profile.name}</p>
              <p><strong>Email:</strong> {profile.email}</p>
              <p><strong>Role:</strong> {profile.role}</p>
            </div>

            <div className="admin-welcome-card">
              <h3>👥 Customer Management ({adminCustomers.length})</h3>

              {adminCustomers.length === 0 ? (
                <p>No customers found.</p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>City</th>
                        <th>Diet</th>
                        <th>Budget</th>
                      </tr>
                    </thead>

                    <tbody>
                      {adminCustomers.map(customer => (
                        <tr key={customer.id}>
                          <td>{customer.name}</td>
                          <td>{customer.email}</td>
                          <td>{customer.phone || '-'}</td>
                          <td>{customer.city || '-'}</td>
                          <td>{customer.diet || '-'}</td>
                          <td>
                            {customer.budget
                              ? `₹${customer.budget}`
                              : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="admin-welcome-card">
              <h3>🧾 Order Management ({adminOrders.length})</h3>

              {adminOrders.length === 0 ? (
                <p>No orders found.</p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Email</th>
                        <th>Restaurant</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {adminOrders.map(order => (
                        <tr key={order.order_id}>
                          <td>{order.order_id}</td>
                          <td>{order.customer_name}</td>
                          <td>{order.customer_email}</td>
                          <td>{order.restaurant}</td>
                          <td>₹{Number(order.total_amount).toFixed(2)}</td>
                          <td>{order.status}</td>
                          <td>
                            {order.created_at
                              ? new Date(order.created_at).toLocaleDateString()
                              : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="admin-welcome-card">
              <h3>🍽️ Restaurant Management ({adminRestaurants.length})</h3>

              {adminRestaurants.length === 0 ? (
                <p>No restaurants found.</p>
              ) : (
                <div className="admin-table-wrapper">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Restaurant</th>
                        <th>City</th>
                        <th>Cuisine</th>
                        <th>Rating</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {adminRestaurants.map(restaurant => (
                        <tr key={restaurant.id}>
                          <td>{restaurant.name}</td>
                          <td>{restaurant.city}</td>
                          <td>{restaurant.cuisine || '-'}</td>
                          <td>{restaurant.rating ?? '-'}</td>
                          <td>
                            {restaurant.is_open ? 'Open' : 'Closed'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          <footer className="dashboard-footer">
            Made with 💜 by Twiggy Genie · Admin Panel
          </footer>
        </div>
      </div>
    </main>
  )
}

  // CUSTOMER DASHBOARD
  return (
    <main className="app">
      <div className="dashboard">
        <aside className="sidebar">
          <div>
            <div className="sidebar-brand">
              <div className="sidebar-mascot">🐥</div>
              <div className="sidebar-brand-name">Twiggy <span>Genie</span></div>
            </div>

            <nav className="nav-menu">
              <button
                className={`nav-item ${!showCartReview && !showOrders && !showFullMenu ? 'active' : ''}`}
                onClick={goHome}
              >
                <span className="nav-icon">⌂</span>Home
              </button>

              <button
                className="nav-item"
                onClick={() => {
                  goHome()
                  setTimeout(() => {
                    document.getElementById('restaurants')?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    })
                  }, 100)
                }}
              >
                <span className="nav-icon">♜</span>Restaurants
              </button>

              <button
                className={`nav-item ${showCartReview ? 'active' : ''}`}
                onClick={openCartReview}
              >
                <span className="nav-icon">🛒</span>My Cart
              </button>

              <button
                className={`nav-item ${showOrders ? 'active' : ''}`}
                onClick={openOrders}
              >
                <span className="nav-icon">▤</span>My Orders
              </button>

              <a className="nav-item" href="#profile">
                <span className="nav-icon">♙</span>Profile
              </a>

              <button className="nav-item logout-button" onClick={logout}>
                <span className="nav-icon">↪</span>Logout
              </button>
            </nav>
          </div>

          <div className="sidebar-footer">
            <p>Good Food,<br /><strong>Good Mood!</strong></p>
            <span>Your happy food buddy ♡</span>
          </div>
        </aside>

        <div className="main-content" id="home">
          <header className="top-header">
            <div className="greeting">
              <h1>Hello, {profile?.name || 'there'}! 👋</h1>
              <p>Let's find something delicious today!</p>
            </div>

            <div className="header-actions">
              <div className="location-pill">📍 {city}</div>
              <button className="notification-button" aria-label="Notifications">♧</button>
            </div>
          </header>

          {showOrders ? (
            <section className="orders-page">
              <div className="cart-review-heading">
                <button className="back-to-home-button" onClick={goHome}>← Back to Home</button>
                <p className="eyebrow">YOUR FOOD JOURNEY</p>
                <h2>My Orders 🧾</h2>
                <p>View, track and manage your food orders.</p>
              </div>

              <div className="orders-toolbar">
                <h3>Your Order History ({orders.length})</h3>
                <button
                  className="continue-shopping-button"
                  onClick={() => fetchOrders(token)}
                  disabled={ordersLoading}
                >
                  {ordersLoading ? 'Refreshing...' : '↻ Refresh Orders'}
                </button>
              </div>

              {ordersError && <p className="error-message">{ordersError}</p>}

              {ordersLoading ? (
                <div className="orders-empty">
                  <h3>Loading your orders...</h3>
                  <p>Please wait while we fetch your order history.</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="orders-empty">
                  <div className="cart-empty-icon">🍽️</div>
                  <h3>No orders yet!</h3>
                  <p>Your placed orders will appear here.</p>
                  <button className="review-chat-button" onClick={goHome}>
                    Explore Restaurants →
                  </button>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map(order => (
                    <article className="order-card" key={order.order_id}>
                      <div className="order-card-header">
                        <div>
                          <h3>🍴 {order.restaurant}</h3>
                          <p>{order.city}</p>
                        </div>
                        <span className={`order-status ${order.status.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </div>

                      <div className="order-id">Order ID: {order.order_id}</div>

                      <div className="order-items">
                        {order.items.map((item, index) => (
                          <div className="order-item" key={`${order.order_id}-${index}`}>
                            <span>{item.dish_name} × {item.quantity}</span>
                            <strong>₹{(Number(item.unit_price) * Number(item.quantity)).toFixed(2)}</strong>
                          </div>
                        ))}
                      </div>

                      <div className="order-total">
                        <span>Order Total</span>
                        <strong>₹{Number(order.total_amount).toFixed(2)}</strong>
                      </div>

                      <p className="order-date">
                        Ordered on: {order.created_at
                          ? new Date(order.created_at).toLocaleString()
                          : 'Date unavailable'}
                      </p>

                      {order.delivery_address && (
                        <p className="order-address">📍 {order.delivery_address}</p>
                      )}

                      <div className="order-actions">
                        <button
                          className="review-chat-button"
                          onClick={() => trackOrder(order.order_id)}
                          disabled={orderActionLoading === order.order_id}
                        >
                          {orderActionLoading === order.order_id ? 'Please wait...' : 'Track Order'}
                        </button>

                        {order.status === 'PLACED' && (
                          <button
                            className="cancel-order-button"
                            onClick={() => cancelOrder(order.order_id)}
                            disabled={orderActionLoading === order.order_id}
                          >
                            Cancel Order
                          </button>
                        )}
                      </div>

                      {trackingOrder?.order_id === order.order_id && (
                        <div className="tracking-details">
                          <h4>📦 Order Details</h4>
                          <p><strong>Status:</strong> {trackingOrder.status}</p>
                          <p><strong>Restaurant:</strong> {trackingOrder.restaurant}</p>
                          <p><strong>Total:</strong> ₹{Number(trackingOrder.total_amount).toFixed(2)}</p>
                          <button className="continue-shopping-button" onClick={() => setTrackingOrder(null)}>
                            Close Details
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          ) : showCartReview ? (
            <section className="cart-review-page">
              <div className="cart-review-heading">
                <button className="back-to-home-button" onClick={goHome}>← Back to Home</button>
                <p className="eyebrow">YOUR ORDER SUMMARY</p>
                <h2>Review Your Cart 🛒</h2>
                <p>Check your items and total before placing your order.</p>
              </div>

              <div className="cart-review-card">
                <div className="cart-review-title">
                  <h3>Your Items ({cart.total_items})</h3>
                  <span>{cart.items.length} different dishes</span>
                </div>

                {cart.items.length === 0 ? (
                  <div className="cart-review-empty">
                    <div>🛒</div>
                    <h3>Your cart is empty!</h3>
                    <p>Explore restaurants and add something delicious.</p>
                    <button onClick={goHome}>Explore Restaurants</button>
                  </div>
                ) : (
                  <>
                    <div className="cart-review-items">
                      {cart.items.map(item => (
                        <div className="cart-review-item" key={item.cart_item_id}>
                          <div className="cart-review-item-info">
                            <h4>{item.dish_name}</h4>
                            <p>₹{Number(item.price).toFixed(2)} × {item.quantity}</p>
                          </div>
                          <strong>₹{Number(item.subtotal).toFixed(2)}</strong>
                        </div>
                      ))}
                    </div>

                    <div className="cart-review-summary">
                      <div><span>Total items</span><strong>{cart.total_items}</strong></div>
                      <div><span>Your budget</span><strong>₹{Number(budget).toFixed(2)}</strong></div>
                      <div className="cart-review-grand-total">
                        <span>Order total</span>
                        <strong>₹{Number(cart.total_amount).toFixed(2)}</strong>
                      </div>

                      {cart.total_amount > Number(budget) ? (
                        <div className="budget-warning">
                          ⚠️ Your order exceeds your budget by ₹{(cart.total_amount - Number(budget)).toFixed(2)}.
                          Ask Twiggy Genie to help reduce your order.
                        </div>
                      ) : (
                        <div className="budget-success">✅ Your order is within your budget!</div>
                      )}
                    </div>

                    <div className="cart-review-actions">
                      <button className="continue-shopping-button" onClick={goHome}>← Continue Shopping</button>
                      <button
                        className="review-chat-button"
                        onClick={() => {
                          setShowCartReview(false)
                          sendMessage('Preview my order')
                        }}
                        disabled={loading}
                      >
                        Ask Genie to Check Order →
                      </button>
                    </div>
                  </>
                )}
              </div>
            </section>
          ) : showFullMenu && restaurantMenu ? (
            <section className="full-menu-page">
              <div className="cart-review-heading">
                <button className="back-to-home-button" onClick={() => setShowFullMenu(false)}>
                  ← Back to Restaurants
                </button>
                <p className="eyebrow">EXPLORE THE MENU</p>
                <h2>{restaurantMenu.restaurant.name} 🍽️</h2>
                <p>{restaurantMenu.restaurant.cuisine} · {restaurantMenu.restaurant.city}</p>
                <p>⭐ {restaurantMenu.restaurant.rating} · {restaurantMenu.menu_count} menu items</p>
              </div>

              {menuError && <p className="error-message">{menuError}</p>}

              <div className="full-menu-grid">
                {restaurantMenu.menu.map(dish => (
                  <article className="menu-dish-card" key={dish.source_id}>
                    <div className="menu-dish-info">
                      <span className={`veg-indicator ${dish.veg_type?.toLowerCase() === 'veg' ? 'veg' : 'nonveg'}`}>
                        {dish.veg_type?.toLowerCase() === 'veg' ? '🟢 Veg' : '🔴 Non-Veg'}
                      </span>
                      <h3>{dish.name}</h3>
                      {dish.description && <p>{dish.description}</p>}
                      <div className="dish-details">
                        <span>⏱ {dish.prep_minutes} min</span>
                        <span>🌶️ {dish.spice_level}/5</span>
                        <span>⭐ {dish.rating}</span>
                      </div>
                    </div>
                    <div className="menu-dish-bottom">
                      <strong>₹{Number(dish.price).toFixed(2)}</strong>
                      <button
                        onClick={() => addDishToCart(dish)}
                        disabled={!dish.available || addingDish === dish.source_id}
                      >
                        {addingDish === dish.source_id ? 'Adding...' : dish.available ? 'Add to Cart +' : 'Unavailable'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <button className="continue-shopping-button" onClick={openCartReview}>
                View My Cart ({cart.total_items}) →
              </button>
            </section>
          ) : (
            <>
              <section className="hero-banner">
                <div className="hero-text">
                  <h2>Your Food Buddy <span>– Twiggy Genie!</span></h2>
                  <p className="hero-sub">Search. Order. Enjoy! ⭐</p>
                  <form className="search-bar" onSubmit={handleSearch}>
                    <span>⌕</span>
                    <input
                      type="text"
                      placeholder="Search for restaurants, cuisines or dishes..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button type="submit" disabled={!searchTerm.trim() || loading}>Search</button>
                  </form>
                </div>

                <div className="hero-visual">
                  <span className="hero-food food-one">🍅</span>
                  <div className="hero-mascot">
                    <span className="big-chef-hat">👨‍🍳</span>
                    <span className="big-chick">🐥</span>
                    <span className="cloche">🍽️</span>
                  </div>
                  <span className="hero-food food-two">🍕</span>
                </div>

                <div className="hero-slogan">Delicious<br />Moments<br />Together! ♡</div>
              </section>

              <section className="category-section">
                <div className="categories-row">
                  {categories.map(category => (
                    <button
                      className={`category-card ${activeCategory === category.name ? 'active' : ''}`}
                      key={category.name}
                      onClick={() => chooseCategory(category.name)}
                      type="button"
                    >
                      {category.name === 'All' ? (
                        <span className="all-category-icon">▦</span>
                      ) : (
                        <span className="category-image">
                          <img src={category.image} alt={category.name} />
                        </span>
                      )}
                      <span>{category.name}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="bottom-grid" id="restaurants">
                <div className="restaurant-section">
                  <div className="section-heading">
                    <h2><span>⭐</span> Popular Restaurants</h2>
                  </div>

                  {restaurantsLoading ? (
                    <p>Loading restaurants...</p>
                  ) : restaurants.length === 0 ? (
                    <div className="orders-empty">
                      <h3>No restaurants found in {city}.</h3>
                      <p>Try changing your city or asking Twiggy Genie to find restaurants.</p>
                    </div>
                  ) : (
                    <div className="restaurants-grid">
                      {restaurants.slice(0, 4).map(restaurant => (
                        <article className="restaurant-card" key={restaurant.source_id}>
                          <div className="card-image">
                            <img src={getRestaurantImage(restaurant.cuisine)} alt={restaurant.name} />
                            <span className="open-badge">{restaurant.is_open ? 'Open' : 'Closed'}</span>
                          </div>

                          <div className="card-body">
                            <div className="restaurant-title-row">
                              <h3>{restaurant.name}</h3>
                              <span className="rating-badge">★ {Number(restaurant.rating).toFixed(1)}</span>
                            </div>
                            <p>{restaurant.cuisine} • {restaurant.city}</p>
                            <div className="card-bottom">
                              <button
                                onClick={() => {
                                  fetchRestaurantMenu(restaurant)
                                  sendMessage(`Find ${restaurant.name} and show me its menu`)
                                }}
                                disabled={menuLoading || loading}
                              >
                                {menuLoading && expandedRestaurant === restaurant.source_id ? 'Loading Menu...' : 'View Menu →'}
                              </button>
                            </div>
                          </div>

                          {expandedRestaurant === restaurant.source_id && (
                            <div className="restaurant-expanded-menu">
                              <div className="expanded-menu-heading">
                                <h3>🍽️ {restaurant.name} Menu</h3>
                                <button
                                  className="close-menu-button"
                                  onClick={() => {
                                    setExpandedRestaurant(null)
                                    setRestaurantMenu(null)
                                    setMenuError('')
                                  }}
                                >
                                  ✕
                                </button>
                              </div>

                              {menuLoading ? (
                                <p>Loading delicious dishes...</p>
                              ) : menuError ? (
                                <p className="error-message">{menuError}</p>
                              ) : restaurantMenu ? (
                                <>
                                  <p className="menu-count">
                                    {restaurantMenu.menu_count} dishes available in this menu
                                  </p>
                                  <div className="expanded-menu-list">
                                    {restaurantMenu.menu.slice(0, 4).map(dish => (
                                      <div className="expanded-menu-item" key={dish.source_id}>
                                        <div>
                                          <span className={`veg-indicator ${dish.veg_type?.toLowerCase() === 'veg' ? 'veg' : 'nonveg'}`}>
                                            {dish.veg_type?.toLowerCase() === 'veg' ? '🟢' : '🔴'}
                                          </span>
                                          <strong>{dish.name}</strong>
                                          <p>{dish.prep_minutes} min · ⭐ {dish.rating}</p>
                                        </div>
                                        <div className="expanded-menu-price">
                                          <strong>₹{Number(dish.price).toFixed(2)}</strong>
                                          <button
                                            onClick={() => addDishToCart(dish)}
                                            disabled={!dish.available || addingDish === dish.source_id}
                                          >
                                            {addingDish === dish.source_id ? 'Adding...' : dish.available ? '+ Add' : 'Unavailable'}
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                  <button className="full-menu-button" onClick={openFullMenu}>
                                    View Full Menu ({restaurantMenu.menu_count}) →
                                  </button>
                                </>
                              ) : null}
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  )}
                </div>

                <aside className="cart-panel" id="cart">
                  <h3>🛒 Your Cart ({cart.total_items})</h3>

                  {cart.items.length === 0 ? (
                    <>
                      <div className="cart-empty-icon">🛒</div>
                      <h4>Cart is empty!</h4>
                      <p>Add some delicious items<br />from our menu.</p>
                      <button onClick={() => sendMessage(`Show me restaurants in ${city}`)} disabled={loading}>
                        Explore Restaurants
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="cart-items-list">
                        {cart.items.map(item => (
                          <div className="cart-item" key={item.cart_item_id}>
                            <div className="cart-item-info">
                              <strong>{item.dish_name}</strong>
                              <span>₹{Number(item.price).toFixed(2)} × {item.quantity}</span>
                            </div>
                            <strong>₹{Number(item.subtotal).toFixed(2)}</strong>
                          </div>
                        ))}
                      </div>

                      <div className="cart-total">
                        <span>Total ({cart.total_items} items)</span>
                        <strong>₹{Number(cart.total_amount).toFixed(2)}</strong>
                      </div>

                      <button onClick={openCartReview} disabled={loading}>
                        Review My Order →
                      </button>
                    </>
                  )}
                </aside>
              </section>

              <section className="chat-section" id="chat">
                <div className="chat-heading">
                  <div>
                    <p className="eyebrow">YOUR FOOD COMPANION</p>
                    <h2>Chat with Twiggy Genie 💜</h2>
                    <p>Ask me to find restaurants, explore menus or manage your order.</p>
                  </div>
                  <div className="online-status">
                    <span className="status-dot"></span>AI Online
                  </div>
                </div>

                <div className="chat-window">
                  <div className="messages">
                    {messages.map((item, index) => (
                      <div className={`message-row ${item.role}`} key={index}>
                        {item.role === 'assistant' && <div className="avatar">🐥</div>}
                        <div className="message-bubble"><p>{item.text}</p></div>
                        {item.role === 'user' && <div className="user-avatar">You</div>}
                      </div>
                    ))}

                    {loading && (
                      <div className="message-row assistant">
                        <div className="avatar">🐥</div>
                        <div className="message-bubble typing">Twiggy Genie is thinking...</div>
                      </div>
                    )}
                  </div>

                  {messages.length <= 1 && (
                    <div className="suggestions">
                      <p>Try asking me:</p>
                      <button onClick={() => sendMessage(`Show me restaurants in ${city}`)}>🔎 Find restaurants</button>
                      <button onClick={() => sendMessage(`Show me vegetarian food in ${city}`)}>🥗 Explore menus</button>
                      <button onClick={() => sendMessage('Help me find food within my budget')}>💰 Find food within my budget</button>
                    </div>
                  )}

                  {error && <p className="error-message chat-error">{error}</p>}

                  <form
                    className="chat-input-area"
                    onSubmit={e => {
                      e.preventDefault()
                      sendMessage()
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Message Twiggy Genie..."
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      disabled={loading}
                    />
                    <button type="submit" disabled={loading || !message.trim()} aria-label="Send message">
                      ➤
                    </button>
                  </form>

                  <p className="chat-footnote">
                    Twiggy Genie can make mistakes. Review your order before confirming it.
                  </p>
                </div>
              </section>

              <footer className="dashboard-footer">
                Made with 💜 by Twiggy Genie · Your happy food buddy
              </footer>
            </>
          )}
        </div>
      </div>
    </main>
  )
}

export default App
