import { useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { 
  fetchProducts, 
  addProduct, 
  updateProduct, 
  deleteProduct,
  clearError,
  clearLastAction 
} from '../store/productsSlice'

// Single Product Item Component
function ProductItem({ product }) {
  const dispatch = useDispatch()
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(product.title)

  const handleUpdate = () => {
    dispatch(updateProduct({
      ...product,
      title: editTitle
    }))
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      dispatch(deleteProduct(product.id))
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
  const dispatch = useDispatch()
  const loading = useSelector((state) => state.products.loading)
  const [title, setTitle] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!title.trim()) return

    dispatch(addProduct({
      title: title,
      body: 'Product description',
      userId: 1
    }))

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

// Main CRUD Demo Page
function CrudDemo() {
  const dispatch = useDispatch()
  const { items, loading, error, lastAction } = useSelector((state) => state.products)

  // Fetch products on component mount
  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  // Clear success message after 3 seconds
  useEffect(() => {
    if (lastAction) {
      const timer = setTimeout(() => {
        dispatch(clearLastAction())
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [lastAction, dispatch])

  return (
    <div className="page">
      <h1>📝 CRUD Operations with Async Thunks</h1>
      
      <p style={{ marginBottom: '20px' }}>
        Learn how to handle API calls with <code>createAsyncThunk</code>. This demo uses a 
        fake API (JSONPlaceholder) to demonstrate Create, Read, Update, and Delete operations.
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
            onClick={() => dispatch(clearError())} 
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
          onClick={() => dispatch(fetchProducts())} 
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

      {/* Code Explanation */}
      <div style={{ marginTop: '40px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
        <h2>🔍 How It Works</h2>
        
        <h3 style={{ marginTop: '20px' }}>1. Creating an Async Thunk</h3>
        <pre style={{ 
          background: '#1e1e1e', 
          color: '#00ff00', 
          padding: '15px', 
          borderRadius: '8px',
          overflow: 'auto',
          fontSize: '13px'
        }}>
{`export const fetchProducts = createAsyncThunk(
  'products/fetchAll',           // Action name
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(API_URL)
      const data = await response.json()
      return data                // Goes to fulfilled
    } catch (error) {
      return rejectWithValue(error.message)  // Goes to rejected
    }
  }
)`}
        </pre>

        <h3 style={{ marginTop: '20px' }}>2. Handling States in extraReducers</h3>
        <pre style={{ 
          background: '#1e1e1e', 
          color: '#00ff00', 
          padding: '15px', 
          borderRadius: '8px',
          overflow: 'auto',
          fontSize: '13px'
        }}>
{`extraReducers: (builder) => {
  builder
    .addCase(fetchProducts.pending, (state) => {
      state.loading = true      // Show loading spinner
      state.error = null
    })
    .addCase(fetchProducts.fulfilled, (state, action) => {
      state.loading = false     // Hide spinner
      state.items = action.payload  // Store the data
    })
    .addCase(fetchProducts.rejected, (state, action) => {
      state.loading = false     // Hide spinner
      state.error = action.payload  // Show error
    })
}`}
        </pre>

        <h3 style={{ marginTop: '20px' }}>3. Dispatching in Component</h3>
        <pre style={{ 
          background: '#1e1e1e', 
          color: '#00ff00', 
          padding: '15px', 
          borderRadius: '8px',
          overflow: 'auto',
          fontSize: '13px'
        }}>
{`// Fetch on mount
useEffect(() => {
  dispatch(fetchProducts())
}, [dispatch])

// Add new product
dispatch(addProduct({ title: 'New Product' }))

// Update product
dispatch(updateProduct({ id: 1, title: 'Updated Title' }))

// Delete product
dispatch(deleteProduct(1))`}
        </pre>

        <h3 style={{ marginTop: '20px' }}>4. Reading State</h3>
        <pre style={{ 
          background: '#1e1e1e', 
          color: '#00ff00', 
          padding: '15px', 
          borderRadius: '8px',
          overflow: 'auto',
          fontSize: '13px'
        }}>
{`const { items, loading, error } = useSelector((state) => state.products)

// Show loading
if (loading) return <Spinner />

// Show error
if (error) return <Error message={error} />

// Show data
return items.map(item => <ProductItem item={item} />)`}
        </pre>
      </div>

      {/* Flow Diagram */}
      <div style={{ marginTop: '30px', padding: '20px', background: '#e3f2fd', borderRadius: '8px' }}>
        <h2>📊 Async Flow</h2>
        <pre style={{ 
          fontFamily: 'monospace',
          fontSize: '14px',
          lineHeight: '1.8'
        }}>
{`User clicks "Add Product"
        ↓
dispatch(addProduct({ title: 'New' }))
        ↓
┌────────────────────────────────┐
│  products/add/pending          │
│  → loading = true              │
└────────────────────────────────┘
        ↓
    API CALL: POST /posts
        ↓
   ┌────┴────┐
   ↓         ↓
SUCCESS    FAILURE
   ↓         ↓
┌──────────────────┐  ┌──────────────────┐
│ products/add/    │  │ products/add/    │
│ fulfilled        │  │ rejected         │
│ → loading=false  │  │ → loading=false  │
│ → items.push()   │  │ → error=message  │
└──────────────────┘  └──────────────────┘
        ↓                     ↓
  UI shows new item    UI shows error`}
        </pre>
      </div>
    </div>
  )
}

export default CrudDemo
