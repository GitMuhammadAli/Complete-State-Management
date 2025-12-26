import { create } from 'zustand'

const API_URL = 'https://jsonplaceholder.typicode.com/posts'

const useProductsStore = create((set, get) => ({
  // State
  items: [],
  loading: false,
  error: null,
  lastAction: null,

  // Clear helpers
  clearError: () => set({ error: null }),
  clearLastAction: () => set({ lastAction: null }),

  // FETCH ALL - Async action (so simple!)
  fetchProducts: async () => {
    set({ loading: true, error: null })
    
    try {
      const response = await fetch(API_URL + '?_limit=10')
      
      if (!response.ok) {
        throw new Error('Failed to fetch products')
      }
      
      const data = await response.json()
      set({ 
        items: data, 
        loading: false,
        lastAction: 'Products loaded successfully!'
      })
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      })
    }
  },

  // ADD - Create new product
  addProduct: async (newProduct) => {
    set({ loading: true, error: null })
    
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      })
      
      if (!response.ok) {
        throw new Error('Failed to add product')
      }
      
      const data = await response.json()
      set((state) => ({ 
        items: [data, ...state.items],
        loading: false,
        lastAction: 'Product added successfully!'
      }))
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      })
    }
  },

  // UPDATE - Edit product
  updateProduct: async (updatedProduct) => {
    set({ loading: true, error: null })
    
    try {
      const response = await fetch(`${API_URL}/${updatedProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      })
      
      if (!response.ok) {
        throw new Error('Failed to update product')
      }
      
      const data = await response.json()
      set((state) => ({
        items: state.items.map(item => 
          item.id === data.id ? data : item
        ),
        loading: false,
        lastAction: 'Product updated successfully!'
      }))
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      })
    }
  },

  // DELETE - Remove product
  deleteProduct: async (productId) => {
    set({ loading: true, error: null })
    
    try {
      const response = await fetch(`${API_URL}/${productId}`, {
        method: 'DELETE'
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete product')
      }
      
      set((state) => ({
        items: state.items.filter(item => item.id !== productId),
        loading: false,
        lastAction: 'Product deleted successfully!'
      }))
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      })
    }
  }
}))

export default useProductsStore
