import { createSlice } from '@reduxjs/toolkit'

const counterSlice = createSlice({
  name: 'counter',
  initialState: {
    value: 0
  },
  reducers: {
    // Simple increment
    increment: (state) => {
      state.value = state.value + 1
    },
    
    // Simple decrement
    decrement: (state) => {
      state.value = state.value - 1
    },
    
    // Increment by custom amount (uses payload)
    incrementByAmount: (state, action) => {
      state.value = state.value + action.payload
    },
    
    // Reset to zero
    reset: (state) => {
      state.value = 0
    }
  }
})

// Export actions
export const { increment, decrement, incrementByAmount, reset } = counterSlice.actions

// Export reducer
export default counterSlice.reducer
