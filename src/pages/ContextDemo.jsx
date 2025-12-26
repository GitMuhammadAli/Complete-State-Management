import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { AppProvider, useAppContext } from '../context/AppContext'
import { addItem as reduxAddItem, clearCart as reduxClearCart } from '../store/cartSlice'
import { toggleTheme as reduxToggleTheme } from '../store/themeSlice'

// ============== CONTEXT COMPONENTS ==============

function ContextUserDisplay({ onRender }) {
  const { user } = useAppContext()
  
  useEffect(() => {
    onRender('ContextUserDisplay')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <div style={{ padding: '10px', background: '#e3f2fd', borderRadius: '4px', marginBottom: '10px' }}>
      👤 Hello, {user.name}
    </div>
  )
}

function ContextThemeToggle({ onRender }) {
  const { theme, toggleTheme } = useAppContext()
  
  useEffect(() => {
    onRender('ContextThemeToggle')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <div style={{ padding: '10px', background: '#fff3e0', borderRadius: '4px', marginBottom: '10px' }}>
      🎨 Theme: {theme}
      <button onClick={toggleTheme} className="secondary" style={{ marginLeft: '10px' }}>
        Toggle
      </button>
    </div>
  )
}

function ContextCartCount({ onRender }) {
  const { cart } = useAppContext()
  
  useEffect(() => {
    onRender('ContextCartCount')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <div style={{ padding: '10px', background: '#e8f5e9', borderRadius: '4px', marginBottom: '10px' }}>
      🛒 Cart: {cart.length} items
    </div>
  )
}

function ContextAddButton({ onRender }) {
  const { addToCart } = useAppContext()
  
  useEffect(() => {
    onRender('ContextAddButton')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <button 
      onClick={() => addToCart({ id: Date.now(), name: 'Item' })}
      className="primary"
    >
      Add to Cart
    </button>
  )
}

function ContextClearButton({ onRender }) {
  const { clearCart } = useAppContext()
  
  useEffect(() => {
    onRender('ContextClearButton')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <button onClick={clearCart} className="danger" style={{ marginLeft: '10px' }}>
      Clear Cart
    </button>
  )
}

// Context Demo Wrapper
function ContextDemoContent({ onRender }) {
  return (
    <div>
      <ContextUserDisplay onRender={onRender} />
      <ContextThemeToggle onRender={onRender} />
      <ContextCartCount onRender={onRender} />
      <div style={{ marginTop: '15px' }}>
        <ContextAddButton onRender={onRender} />
        <ContextClearButton onRender={onRender} />
      </div>
    </div>
  )
}

// ============== REDUX COMPONENTS ==============

function ReduxUserDisplay({ onRender }) {
  const name = useSelector((state) => state.user.name)
  
  useEffect(() => {
    onRender('ReduxUserDisplay')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <div style={{ padding: '10px', background: '#e3f2fd', borderRadius: '4px', marginBottom: '10px' }}>
      👤 Hello, {name}
    </div>
  )
}

function ReduxThemeToggle({ onRender }) {
  const theme = useSelector((state) => state.theme.value)
  const dispatch = useDispatch()
  
  useEffect(() => {
    onRender('ReduxThemeToggle')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <div style={{ padding: '10px', background: '#fff3e0', borderRadius: '4px', marginBottom: '10px' }}>
      🎨 Theme: {theme}
      <button onClick={() => dispatch(reduxToggleTheme())} className="secondary" style={{ marginLeft: '10px' }}>
        Toggle
      </button>
    </div>
  )
}

function ReduxCartCount({ onRender }) {
  const items = useSelector((state) => state.cart.items)
  
  useEffect(() => {
    onRender('ReduxCartCount')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <div style={{ padding: '10px', background: '#e8f5e9', borderRadius: '4px', marginBottom: '10px' }}>
      🛒 Cart: {items.length} items
    </div>
  )
}

function ReduxAddButton({ onRender }) {
  const dispatch = useDispatch()
  
  useEffect(() => {
    onRender('ReduxAddButton')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <button 
      onClick={() => dispatch(reduxAddItem({ id: Date.now(), name: 'Item' }))}
      className="primary"
    >
      Add to Cart
    </button>
  )
}

function ReduxClearButton({ onRender }) {
  const dispatch = useDispatch()
  
  useEffect(() => {
    onRender('ReduxClearButton')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  })
  
  return (
    <button onClick={() => dispatch(reduxClearCart())} className="danger" style={{ marginLeft: '10px' }}>
      Clear Cart
    </button>
  )
}

// ============== MAIN PAGE ==============

function ContextDemo() {
  const [contextLogs, setContextLogs] = useState([])
  const [reduxLogs, setReduxLogs] = useState([])

  const handleContextRender = (componentName) => {
    setContextLogs(prev => [...prev.slice(-19), `${new Date().toLocaleTimeString()} - ${componentName} rendered`])
  }

  const handleReduxRender = (componentName) => {
    setReduxLogs(prev => [...prev.slice(-19), `${new Date().toLocaleTimeString()} - ${componentName} rendered`])
  }

  const clearLogs = () => {
    setContextLogs([])
    setReduxLogs([])
  }

  return (
    <div className="page">
      <h1>📦 Context vs Redux: Re-render Comparison</h1>
      
      <p style={{ marginBottom: '20px' }}>
        Click "Add to Cart" in each box and watch the console logs. Notice how Context re-renders 
        ALL components while Redux only re-renders the CartCount component.
      </p>

      <button onClick={clearLogs} className="secondary" style={{ marginBottom: '20px' }}>
        🗑️ Clear Logs
      </button>

      <div className="comparison">
        {/* Context Side */}
        <div className="comparison-box context">
          <h3>⚠️ Context API</h3>
          <p style={{ fontSize: '12px', color: '#666', marginBottom: '15px' }}>
            All components re-render on ANY state change
          </p>
          
          <AppProvider>
            <ContextDemoContent onRender={handleContextRender} />
          </AppProvider>

          <div className="console-box" style={{ marginTop: '15px' }}>
            <h3>Console Logs ({contextLogs.length})</h3>
            {contextLogs.length === 0 ? (
              <div style={{ color: '#888' }}>Click a button to see renders...</div>
            ) : (
              contextLogs.map((log, i) => (
                <div key={i} className="log-entry">{log}</div>
              ))
            )}
          </div>
        </div>

        {/* Redux Side */}
        <div className="comparison-box redux">
          <h3>✅ Redux Toolkit</h3>
          <p style={{ fontSize: '12px', color: '#666', marginBottom: '15px' }}>
            Only affected components re-render
          </p>
          
          <ReduxUserDisplay onRender={handleReduxRender} />
          <ReduxThemeToggle onRender={handleReduxRender} />
          <ReduxCartCount onRender={handleReduxRender} />
          <div style={{ marginTop: '15px' }}>
            <ReduxAddButton onRender={handleReduxRender} />
            <ReduxClearButton onRender={handleReduxRender} />
          </div>

          <div className="console-box" style={{ marginTop: '15px' }}>
            <h3>Console Logs ({reduxLogs.length})</h3>
            {reduxLogs.length === 0 ? (
              <div style={{ color: '#888' }}>Click a button to see renders...</div>
            ) : (
              reduxLogs.map((log, i) => (
                <div key={i} className="log-entry">{log}</div>
              ))
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
        <h2>🔍 What's Happening?</h2>
        
        <h3 style={{ marginTop: '15px' }}>Context (Left Side):</h3>
        <p>
          When you click "Add to Cart", the context value object changes. Since ALL 5 components 
          consume the same context, ALL 5 re-render — even UserDisplay which only needs the user name.
        </p>

        <h3 style={{ marginTop: '15px' }}>Redux (Right Side):</h3>
        <p>
          When you click "Add to Cart", only the cart state changes. Redux's useSelector is smart — 
          it only triggers re-renders for components that use the changed data. So only CartCount re-renders.
        </p>

        <div style={{ marginTop: '20px', padding: '15px', background: '#fff3cd', borderRadius: '4px' }}>
          <strong>💡 Key Insight:</strong> In a real app with 100+ components, Context would cause 
          100 unnecessary re-renders while Redux would cause only 1. This is a massive performance difference!
        </div>
      </div>
    </div>
  )
}

export default ContextDemo
