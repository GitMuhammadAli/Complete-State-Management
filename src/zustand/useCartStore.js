import { create } from 'zustand'

const useCartStore = create((set) => ({
  // State
  items: [],

  // Actions
  addItem: (item) => set((state) => ({ 
    items: [...state.items, item] 
  })),
  
  removeItem: (itemId) => set((state) => ({ 
    items: state.items.filter(item => item.id !== itemId) 
  })),
  
  clearCart: () => set({ items: [] }),

  // Computed (getter-like function)
  getTotal: () => {
    const state = useCartStore.getState()
    return state.items.reduce((sum, item) => sum + (item.price || 0), 0)
  }
}))

export default useCartStore
