import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { increment, decrement, incrementByAmount, reset } from '../store/counterSlice'
import { setName } from '../store/userSlice'
import { toggleTheme } from '../store/themeSlice'
import { addItem, removeItem, clearCart } from '../store/cartSlice'

function ReduxDemo() {
  const dispatch = useDispatch()
  
  // Select individual pieces of state
  const count = useSelector((state) => state.counter.value)
  const userName = useSelector((state) => state.user.name)
  const theme = useSelector((state) => state.theme.value)
  const cartItems = useSelector((state) => state.cart.items)

  // Local state for form inputs
  const [customAmount, setCustomAmount] = useState(5)
  const [newName, setNewName] = useState('')

  return (
    <div className="page">
      <h1>🔄 Redux Toolkit Basics</h1>
      
      <p style={{ marginBottom: '20px' }}>
        Learn the core concepts: store, slices, actions, and selectors.
      </p>

      {/* Counter Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2>1️⃣ Counter Slice (Basic Actions)</h2>
        <p style={{ color: '#666', marginBottom: '15px' }}>
          Simple increment/decrement actions and actions with payload.
        </p>
        
        <div className="counter-demo">
          <div className="counter-value">{count}</div>
          
          <div className="counter-buttons">
            <button onClick={() => dispatch(decrement())} className="danger">
              - 1
            </button>
            <button onClick={() => dispatch(increment())} className="success">
              + 1
            </button>
            <button onClick={() => dispatch(reset())} className="secondary">
              Reset
            </button>
          </div>

          <div className="form-inline" style={{ marginTop: '15px' }}>
            <input
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(Number(e.target.value))}
              style={{ width: '80px', textAlign: 'center' }}
            />
            <button 
              onClick={() => dispatch(incrementByAmount(customAmount))}
              className="primary"
            >
              Add {customAmount}
            </button>
          </div>
        </div>

        <div style={{ marginTop: '20px', padding: '15px', background: '#e8f5e9', borderRadius: '8px' }}>
          <strong>Code:</strong>
          <pre style={{ marginTop: '10px', fontSize: '13px', overflow: 'auto' }}>
{`// Dispatch simple action
dispatch(increment())

// Dispatch action with payload
dispatch(incrementByAmount(${customAmount}))

// Read state
const count = useSelector((state) => state.counter.value)`}
          </pre>
        </div>
      </section>

      {/* User Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2>2️⃣ User Slice (Actions with Payload)</h2>
        <p style={{ color: '#666', marginBottom: '15px' }}>
          Update user data by passing values to actions.
        </p>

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
                  dispatch(setName(newName))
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
          <strong>Code:</strong>
          <pre style={{ marginTop: '10px', fontSize: '13px', overflow: 'auto' }}>
{`// Action with payload
dispatch(setName('${newName || 'New Name'}'))

// The slice reducer:
setName: (state, action) => {
  state.name = action.payload  // payload = '${newName || 'New Name'}'
}`}
          </pre>
        </div>
      </section>

      {/* Theme Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2>3️⃣ Theme Slice (Toggle Action)</h2>
        <p style={{ color: '#666', marginBottom: '15px' }}>
          Simple boolean/toggle state management.
        </p>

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
          <button onClick={() => dispatch(toggleTheme())} className="primary">
            Toggle Theme
          </button>
        </div>

        <div style={{ marginTop: '20px', padding: '15px', background: '#fff3e0', borderRadius: '8px' }}>
          <strong>Code:</strong>
          <pre style={{ marginTop: '10px', fontSize: '13px', overflow: 'auto' }}>
{`// Toggle action (no payload needed)
dispatch(toggleTheme())

// The slice reducer:
toggleTheme: (state) => {
  state.value = state.value === 'light' ? 'dark' : 'light'
}`}
          </pre>
        </div>
      </section>

      {/* Cart Section */}
      <section style={{ marginBottom: '40px' }}>
        <h2>4️⃣ Cart Slice (Array State)</h2>
        <p style={{ color: '#666', marginBottom: '15px' }}>
          Managing arrays: add, remove, and clear items.
        </p>

        <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button 
              onClick={() => dispatch(addItem({ 
                id: Date.now(), 
                name: `Product ${cartItems.length + 1}`,
                price: Math.floor(Math.random() * 100) + 10
              }))}
              className="success"
            >
              ➕ Add Random Product
            </button>
            <button 
              onClick={() => dispatch(clearCart())}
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
                    onClick={() => dispatch(removeItem(item.id))}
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
          <strong>Code:</strong>
          <pre style={{ marginTop: '10px', fontSize: '13px', overflow: 'auto' }}>
{`// Add item (push to array)
dispatch(addItem({ id: 123, name: 'Product', price: 50 }))

// Remove item (filter array)
dispatch(removeItem(123))  // removes item with id 123

// Clear all
dispatch(clearCart())

// Slice reducers:
addItem: (state, action) => {
  state.items.push(action.payload)
},
removeItem: (state, action) => {
  state.items = state.items.filter(item => item.id !== action.payload)
}`}
          </pre>
        </div>
      </section>

      {/* Summary */}
      <section style={{ padding: '20px', background: '#e8eaf6', borderRadius: '8px' }}>
        <h2>📝 Summary</h2>
        <table style={{ width: '100%', marginTop: '15px' }}>
          <thead>
            <tr style={{ background: '#3f51b5', color: 'white' }}>
              <th style={{ padding: '10px' }}>Hook</th>
              <th style={{ padding: '10px' }}>Purpose</th>
              <th style={{ padding: '10px' }}>Example</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}><code>useSelector</code></td>
              <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>Read from store</td>
              <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}><code>useSelector(state =&gt; state.counter.value)</code></td>
            </tr>
            <tr style={{ background: '#f5f5f5' }}>
              <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}><code>useDispatch</code></td>
              <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}>Get dispatch function</td>
              <td style={{ padding: '10px', borderBottom: '1px solid #ddd' }}><code>const dispatch = useDispatch()</code></td>
            </tr>
            <tr>
              <td style={{ padding: '10px' }}><code>dispatch()</code></td>
              <td style={{ padding: '10px' }}>Send action to store</td>
              <td style={{ padding: '10px' }}><code>dispatch(increment())</code></td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  )
}

export default ReduxDemo
