import { create } from 'zustand'

const useCounterStore = create((set) => ({
  // State
  value: 0,

  // Actions
  increment: () => set((state) => ({ value: state.value + 1 })),
  
  decrement: () => set((state) => ({ value: state.value - 1 })),
  
  incrementByAmount: (amount) => set((state) => ({ value: state.value + amount })),
  
  reset: () => set({ value: 0 })
}))

export default useCounterStore
