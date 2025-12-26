import { createContext, useState, useContext } from 'react'

// Create context
const AppContext = createContext()

// Provider component
export function AppProvider({ children }) {
  const [user, setUser] = useState({ name: 'Usama' })
  const [theme, setTheme] = useState('light')
  const [cart, setCart] = useState([])

  // Actions
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  const addToCart = (item) => {
    setCart([...cart, item])
  }

  const removeFromCart = (itemId) => {
    setCart(cart.filter(item => item.id !== itemId))
  }

  const clearCart = () => {
    setCart([])
  }

  // Value object (this entire object changes on ANY state update)
  const value = {
    user,
    setUser,
    theme,
    toggleTheme,
    cart,
    addToCart,
    removeFromCart,
    clearCart
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

// Custom hook for using context
export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider')
  }
  return context
}

export default AppContext
