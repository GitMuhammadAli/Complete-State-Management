import { configureStore } from '@reduxjs/toolkit'
import counterReducer from './counterSlice'
import userReducer from './userSlice'
import themeReducer from './themeSlice'
import cartReducer from './cartSlice'
import productsReducer from './productsSlice'

const store = configureStore({
  reducer: {
    counter: counterReducer,
    user: userReducer,
    theme: themeReducer,
    cart: cartReducer,
    products: productsReducer
  }
})

export default store
