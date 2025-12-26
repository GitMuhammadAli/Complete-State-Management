import { useEffect, useState } from 'react'
import useProductsStore from '../zustand/useProductsStore'

// Single Product Item Component
function ProductItem({ product }) {
  const updateProduct = useProductsStore((state) => state.updateProduct)
  const deleteProduct = useProductsStore((state) => state.deleteProduct)
  
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(product.title)

  const handleUpdate = () => {
    updateProduct({ ...product, title: editTitle })
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProduct(product.id)
    }
  }

  const handleCancel = () => {
    setEditTitle(product.title)
    setIsEditing(false)
  }

  return (
    <li className={`product-item ${isEditing ? 'editing' : ''}`}>
      {isEditing ? (
        <div className="edit-form">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            autoFocus
          />
          <button onClick={handleUpdate} className="success">Save</button>
          <button onClick={handleCancel} className="secondary">Cancel</button>
        </div>
      ) : (
        <>
          <span className="title">
            <strong>#{product.id}</strong> - {product.title}
          </span>
          <div className="actions">
            <button onClick={() => setIsEditing(true)} className="primary">
              ✏️ Edit
            </button>
            <button onClick={handleDelete} className="danger">
              🗑️ Delete
            </button>
          </div>
        </>
      )}
    </li>
  )
}

// Add Product Form Component
function AddProductForm() {
  const loading = useProductsStore((state) => state.loading)
  const addProduct = useProductsStore((state) => state.addProduct)
  const [title, setTitle] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!title.trim()) return

    addProduct({
      title: title,
      body: 'Product description',
      userId: 1
    })

    setTitle('')
  }

  return (
    <form onSubmit={handleSubmit} className="form-inline" style={{ marginBottom: '20px' }}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter product name..."
        disabled={loading}
      />
      <button type="submit" className="success" disabled={loading || !title.trim()}>
        {loading ? '⏳ Adding...' : '➕ Add Product'}
      </button>
    </form>
  )
}

// Main Page
function ZustandCrudDemo() {
  // Zustand - select what you need
  const items = useProductsStore((state) => state.items)
  const loading = useProductsStore((state) => state.loading)
  const error = useProductsStore((state) => state.error)
  const lastAction = useProductsStore((state) => state.lastAction)
  const fetchProducts = useProductsStore((state) => state.fetchProducts)
  const clearError = useProductsStore((state) => state.clearError)
  const clearLastAction = useProductsStore((state) => state.clearLastAction)

  // Fetch on mount
  useEffect(() => {
    fetchProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Clear success message after 3 seconds
  useEffect(() => {
    if (lastAction) {
      const timer = setTimeout(() => {
        clearLastAction()
      }, 3000)
      return () => clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastAction])

  return (
    <div className="page">
      <h1>🐻 Zustand CRUD (Async)</h1>
      
      <p style={{ marginBottom: '20px' }}>
        See how simple async operations are with Zustand - no createAsyncThunk needed!
      </p>

      {/* Stats */}
      <div className="stats">
        <div className="stat-box">
          <div className="number">{items.length}</div>
          <div className="label">Total Products</div>
        </div>
        <div className="stat-box">
          <div className="number" style={{ color: loading ? '#ffc107' : '#28a745' }}>
            {loading ? '⏳' : '✅'}
          </div>
          <div className="label">{loading ? 'Loading...' : 'Ready'}</div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-box">
          <strong>Error:</strong> {error}
          <button 
            onClick={clearError} 
            style={{ marginLeft: '10px', padding: '2px 8px' }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Success Message */}
      {lastAction && (
        <div className="success-box">
          ✅ {lastAction}
        </div>
      )}

      {/* Add Product Form */}
      <h2>Create New Product</h2>
      <AddProductForm />

      {/* Products List */}
      <h2>Products List</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <button 
          onClick={fetchProducts} 
          className="primary"
          disabled={loading}
        >
          {loading ? '⏳ Loading...' : '🔄 Refresh Products'}
        </button>
      </div>

      {loading && items.length === 0 ? (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p style={{ marginTop: '15px' }}>Loading products...</p>
        </div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
          No products found. Add one above!
        </div>
      ) : (
        <ul className="product-list">
          {items.map((product) => (
            <ProductItem key={product.id} product={product} />
          ))}
        </ul>
      )}

      {/* Code Comparison */}
      <div style={{ marginTop: '40px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
        <h2>🔍 Zustand vs Redux: Async Code</h2>
        
        <div className="comparison" style={{ marginTop: '20px' }}>
          {/* Redux Side */}
          <div style={{ padding: '15px', background: '#ffebee', borderRadius: '8px' }}>
            <h3 style={{ color: '#c62828', marginBottom: '10px' }}>Redux Toolkit (verbose)</h3>
            <pre style={{ 
              fontSize: '11px', 
              overflow: 'auto',
              background: '#1e1e1e',
              color: '#00ff00',
              padding: '10px',
              borderRadius: '4px'
            }}>
{`// Step 1: Create async thunk
export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch(API_URL)
      return await res.json()
    } catch (err) {
      return rejectWithValue(err.message)
    }
  }
)

// Step 2: Handle in extraReducers
extraReducers: (builder) => {
  builder
    .addCase(fetchProducts.pending, (state) => {
      state.loading = true
    })
    .addCase(fetchProducts.fulfilled, (state, action) => {
      state.loading = false
      state.items = action.payload
    })
    .addCase(fetchProducts.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload
    })
}

// Step 3: Dispatch
dispatch(fetchProducts())`}
            </pre>
          </div>

          {/* Zustand Side */}
          <div style={{ padding: '15px', background: '#e8f5e9', borderRadius: '8px' }}>
            <h3 style={{ color: '#2e7d32', marginBottom: '10px' }}>Zustand (simple!)</h3>
            <pre style={{ 
              fontSize: '11px', 
              overflow: 'auto',
              background: '#1e1e1e',
              color: '#00ff00',
              padding: '10px',
              borderRadius: '4px'
            }}>
{`// Just write async function!
const useProductsStore = create((set) => ({
  items: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true, error: null })
    
    try {
      const res = await fetch(API_URL)
      const data = await res.json()
      set({ items: data, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  }
}))

// Just call it!
const fetchProducts = useProductsStore(s => s.fetchProducts)
fetchProducts()`}
            </pre>
          </div>
        </div>

        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          background: '#e3f2fd', 
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <strong>💡 Key Difference:</strong> Zustand lets you write async code naturally. 
          No thunks, no extraReducers, no pending/fulfilled/rejected boilerplate!
        </div>
      </div>
    </div>
  )
}

export default ZustandCrudDemo
