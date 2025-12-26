import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

// Base URL for fake API
const API_URL = 'https://jsonplaceholder.typicode.com/posts'

// ============== ASYNC THUNKS ==============

// READ - Fetch all products
export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(API_URL + '?_limit=10')  // Limit to 10 items
      
      if (!response.ok) {
        throw new Error('Failed to fetch products')
      }
      
      const data = await response.json()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// CREATE - Add new product
export const addProduct = createAsyncThunk(
  'products/add',
  async (newProduct, { rejectWithValue }) => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newProduct)
      })
      
      if (!response.ok) {
        throw new Error('Failed to add product')
      }
      
      const data = await response.json()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// UPDATE - Edit product
export const updateProduct = createAsyncThunk(
  'products/update',
  async (updatedProduct, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/${updatedProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedProduct)
      })
      
      if (!response.ok) {
        throw new Error('Failed to update product')
      }
      
      const data = await response.json()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// DELETE - Remove product
export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/${productId}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete product')
      }
      
      return productId  // Return the ID so we know which one to remove
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// ============== SLICE ==============

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    loading: false,
    error: null,
    lastAction: null  // Track what action just completed
  },
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearLastAction: (state) => {
      state.lastAction = null
    }
  },
  
  // extraReducers handles async thunk actions
  extraReducers: (builder) => {
    builder
      // ===== FETCH ALL =====
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        state.items = action.payload
        state.lastAction = 'Products loaded successfully!'
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Failed to fetch products'
      })
      
      // ===== ADD =====
      .addCase(addProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.loading = false
        state.items.unshift(action.payload)  // Add to beginning of list
        state.lastAction = 'Product added successfully!'
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Failed to add product'
      })
      
      // ===== UPDATE =====
      .addCase(updateProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
        state.lastAction = 'Product updated successfully!'
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Failed to update product'
      })
      
      // ===== DELETE =====
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false
        state.items = state.items.filter(item => item.id !== action.payload)
        state.lastAction = 'Product deleted successfully!'
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload || 'Failed to delete product'
      })
  }
})

export const { clearError, clearLastAction } = productsSlice.actions
export default productsSlice.reducer
