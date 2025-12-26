import { useState } from 'react'
import useCounterStore from '../zustand/useCounterStore'
import useUserStore from '../zustand/useUserStore'
import useThemeStore from '../zustand/useThemeStore'
import useCartStore from '../zustand/useCartStore'

function ZustandDemo() {
  // Zustand - just call the hook directly!
  const count = useCounterStore((state) => state.value)
  const increment = useCounterStore((state) => state.increment)
  const decrement = useCounterStore((state) => state.decrement)
  const incrementByAmount = useCounterStore((state) => state.incrementByAmount)
  const reset = useCounterStore((state) => state.reset)

  const userName = useUserStore((state) => state.name)
  const setName = useUserStore((state) => state.setName)

  const theme = useThemeStore((state) => state.theme)
  const toggleTheme = useThemeStore((state) => state.toggleTheme)

  const cartItems = useCartStore((state) => state.items)
  const addItem = useCartStore((state) => state.addItem)
  const removeItem = useCartStore((state) => state.removeItem)
  const clearCart = useCartStore((state) => state.clearCart)

  // Local state for inputs
  const [customAmount, setCustomAmount] = useState(5)
  const [newName, setNewName] = useState('')

  return (
    <div className="page">
      <h1>🐻 Zustand Basics</h1>
      
      <p style={{ marginBottom: '20px' }}>
        Zustand is a minimal state management library. No Provider needed, no boilerplate!
      </p>

      {/* Comparison highlight */}
      <div style={{ 
        padding: '20px', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        borderRadius: '8px',
        marginBottom: '30px'
      }}>
        <h3 style={{ marginBottom: '10px' }}>✨ Why Zustand?</h3>
        <ul style={{ marginLeft: '20px' }}>
          <li>No Provider wrapper needed</li>
          <li>No boilerplate (createSlice, configureStore, etc.)</li>
          <li>Async actions are just async functions</li>
          <li>Tiny bundle size (~1KB)</li>
          <li>Same selective re-rendering as Redux</li>
        </ul>
      </div>

      {/* Counter Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2>1️⃣ Counter Store</h2>
        
        <div className="counter-demo">
          <div className="counter-value">{count}</div>
          
          <div className="counter-buttons">
            <button onClick={decrement} className="danger">- 1</button>
            <button onClick={increment} className="success">+ 1</button>
            <button onClick={reset} className="secondary">Reset</button>
          </div>

          <div className="form-inline" style={{ marginTop: '15px' }}>
            <input
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(Number(e.target.value))}
              style={{ width: '80px', textAlign: 'center' }}
            />
            <button onClick={() => incrementByAmount(customAmount)} className="primary">
              Add {customAmount}
            </button>
          </div>
        </div>

        <div style={{ marginTop: '20px', padding: '15px', background: '#e8f5e9', borderRadius: '8px' }}>
          <strong>Zustand Code:</strong>
          <pre style={{ marginTop: '10px', fontSize: '13px', overflow: 'auto' }}>
{`// Create store (that's it!)
const useCounterStore = create((set) => ({
  value: 0,
  increment: () => set((state) => ({ value: state.value + 1 })),
  decrement: () => set((state) => ({ value: state.value - 1 })),
  reset: () => set({ value: 0 })
}))

// Use in component (no Provider needed!)
const count = useCounterStore((state) => state.value)
const increment = useCounterStore((state) => state.increment)

<button onClick={increment}>+1</button>`}
          </pre>
        </div>
      </section>

      {/* User Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2>2️⃣ User Store</h2>

        <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
          <div style={{ fontSize: '24px', marginBottom: '15px' }}>
            👤 Current User: <strong>{userName}</strong>
          </div>

          <div className="form-inline">
            <input
              type="text"
              placeholder="Enter new name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button 
              onClick={() => {
                if (newName.trim()) {
                  setName(newName)
                  setNewName('')
                }
              }}
              className="primary"
            >
              Update Name
            </button>
          </div>
        </div>

        <div style={{ marginTop: '20px', padding: '15px', background: '#e3f2fd', borderRadius: '8px' }}>
          <strong>Zustand Code:</strong>
          <pre style={{ marginTop: '10px', fontSize: '13px', overflow: 'auto' }}>
{`const useUserStore = create((set) => ({
  name: 'Usama',
  setName: (name) => set({ name })
}))

// Use directly - no dispatch needed!
const userName = useUserStore((state) => state.name)
const setName = useUserStore((state) => state.setName)

setName('New Name')  // Just call it!`}
          </pre>
        </div>
      </section>

      {/* Theme Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2>3️⃣ Theme Store</h2>

        <div style={{ 
          padding: '30px', 
          background: theme === 'dark' ? '#1a1a2e' : '#f8f9fa',
          color: theme === 'dark' ? '#fff' : '#333',
          borderRadius: '8px',
          textAlign: 'center',
          transition: 'all 0.3s'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>
            {theme === 'dark' ? '🌙' : '☀️'}
          </div>
          <div style={{ fontSize: '24px', marginBottom: '15px' }}>
            Current Theme: <strong>{theme}</strong>
          </div>
          <button onClick={toggleTheme} className="primary">
            Toggle Theme
          </button>
        </div>
      </section>

      {/* Cart Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2>4️⃣ Cart Store (Array State)</h2>

        <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button 
              onClick={() => addItem({ 
                id: Date.now(), 
                name: `Product ${cartItems.length + 1}`,
                price: Math.floor(Math.random() * 100) + 10
              })}
              className="success"
            >
              ➕ Add Random Product
            </button>
            <button 
              onClick={clearCart}
              className="danger"
              disabled={cartItems.length === 0}
            >
              🗑️ Clear Cart
            </button>
          </div>

          <div style={{ fontSize: '18px', marginBottom: '15px' }}>
            🛒 Cart ({cartItems.length} items)
          </div>

          {cartItems.length === 0 ? (
            <div style={{ color: '#666', fontStyle: 'italic' }}>Cart is empty</div>
          ) : (
            <ul style={{ listStyle: 'none' }}>
              {cartItems.map(item => (
                <li key={item.id} className="product-item">
                  <span className="title">{item.name} - ${item.price}</span>
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="danger"
                    style={{ padding: '5px 10px' }}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div style={{ marginTop: '15px', fontSize: '20px', fontWeight: 'bold' }}>
            Total: ${cartItems.reduce((sum, item) => sum + item.price, 0)}
          </div>
        </div>

        <div style={{ marginTop: '20px', padding: '15px', background: '#fce4ec', borderRadius: '8px' }}>
          <strong>Zustand Code:</strong>
          <pre style={{ marginTop: '10px', fontSize: '13px', overflow: 'auto' }}>
{`const useCartStore = create((set) => ({
  items: [],
  
  addItem: (item) => set((state) => ({ 
    items: [...state.items, item] 
  })),
  
  removeItem: (id) => set((state) => ({ 
    items: state.items.filter(item => item.id !== id) 
  })),
  
  clearCart: () => set({ items: [] })
}))

// Use it
const items = useCartStore((state) => state.items)
const addItem = useCartStore((state) => state.addItem)

addItem({ id: 1, name: 'Product', price: 50 })`}
          </pre>
        </div>
      </section>

      {/* Comparison Table */}
      <section style={{ padding: '20px', background: '#fff3e0', borderRadius: '8px' }}>
        <h2>📊 Redux vs Zustand Comparison</h2>
        
        <table style={{ width: '100%', marginTop: '15px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#ff9800', color: 'white' }}>
              <th style={{ padding: '12px', textAlign: 'left' }}>Feature</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Redux Toolkit</th>
              <th style={{ padding: '12px', textAlign: 'left' }}>Zustand</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '12px' }}>Setup</td>
              <td style={{ padding: '12px' }}>configureStore + Provider</td>
              <td style={{ padding: '12px' }}>create() - done!</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #ddd', background: '#fff8e1' }}>
              <td style={{ padding: '12px' }}>Boilerplate</td>
              <td style={{ padding: '12px' }}>createSlice, actions, reducers</td>
              <td style={{ padding: '12px' }}>Just state + functions</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '12px' }}>Update State</td>
              <td style={{ padding: '12px' }}>dispatch(action())</td>
              <td style={{ padding: '12px' }}>action() directly</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #ddd', background: '#fff8e1' }}>
              <td style={{ padding: '12px' }}>Async</td>
              <td style={{ padding: '12px' }}>createAsyncThunk + extraReducers</td>
              <td style={{ padding: '12px' }}>Just use async/await</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '12px' }}>Bundle Size</td>
              <td style={{ padding: '12px' }}>~11KB</td>
              <td style={{ padding: '12px' }}>~1KB</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #ddd', background: '#fff8e1' }}>
              <td style={{ padding: '12px' }}>DevTools</td>
              <td style={{ padding: '12px' }}>Built-in</td>
              <td style={{ padding: '12px' }}>Middleware available</td>
            </tr>
            <tr>
              <td style={{ padding: '12px' }}>Learning Curve</td>
              <td style={{ padding: '12px' }}>Medium</td>
              <td style={{ padding: '12px' }}>Easy</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  )
}

export default ZustandDemo
