# Complete State Management Guide: Context, Redux Toolkit & Zustand

> **Your Ultimate Interview Preparation Guide**
> Master every concept, answer every question, shut down every interviewer.

---

## Table of Contents

1. [The Problem: Why State Management?](#1-the-problem-why-state-management)
2. [Solution 1: Context API](#2-solution-1-context-api)
3. [Solution 2: Redux Toolkit](#3-solution-2-redux-toolkit)
4. [Solution 3: Zustand](#4-solution-3-zustand)
5. [File-by-File Code Breakdown](#5-file-by-file-code-breakdown)
6. [Deep Concepts](#6-deep-concepts)
7. [Pros and Cons Comparison](#7-pros-and-cons-comparison)
8. [Interview Questions & Answers](#8-interview-questions--answers)
9. [Common Mistakes & How to Avoid](#9-common-mistakes--how-to-avoid)
10. [Best Practices](#10-best-practices)

---

# 1. The Problem: Why State Management?

## 1.1 What is State?

State is **data that changes over time** in your application.

```js
// Examples of state:
const [count, setCount] = useState(0)        // UI state
const [user, setUser] = useState(null)       // Auth state
const [products, setProducts] = useState([]) // Data state
const [theme, setTheme] = useState('dark')   // Preference state
```

## 1.2 The Prop Drilling Problem

Imagine this component tree:

```
        App
       /   \
    Header  Main
      |       |
   Navbar   Content
      |       |
   UserIcon  ProductList
                |
              CartButton
```

If `UserIcon` and `CartButton` both need the user's name:

**Without State Management:**
```jsx
// App.jsx
function App() {
  const [user, setUser] = useState({ name: 'Usama' })
  
  return (
    <>
      <Header user={user} />           {/* Pass down */}
      <Main user={user} />             {/* Pass down */}
    </>
  )
}

// Header.jsx
function Header({ user }) {
  return <Navbar user={user} />        {/* Pass down again */}
}

// Navbar.jsx
function Navbar({ user }) {
  return <UserIcon user={user} />      {/* Pass down again */}
}

// UserIcon.jsx - FINALLY uses it!
function UserIcon({ user }) {
  return <span>{user.name}</span>
}
```

**Problems:**
1. Components receive props they don't use (Header, Navbar)
2. Adding new data = changing every component in the chain
3. Hard to track where data comes from
4. Code becomes unmaintainable

---

# 2. Solution 1: Context API

## 2.1 What is Context?

Context is React's built-in way to share data without prop drilling.

## 2.2 Complete Code Breakdown

```jsx
// context/AppContext.jsx

import { createContext, useState, useContext } from 'react'
```

**Line-by-line:**
- `createContext` - Creates a context object
- `useState` - React hook for local state
- `useContext` - Hook to consume context

```jsx
// Create the context object
const AppContext = createContext()
```

**What happens here:**
- Creates a Context object with `Provider` and `Consumer` components
- Returns `{ Provider, Consumer }` internally
- `Provider` wraps components that need access
- We'll use `useContext` hook instead of `Consumer`

```jsx
export function AppProvider({ children }) {
  const [user, setUser] = useState({ name: 'Usama' })
  const [theme, setTheme] = useState('light')
  const [cart, setCart] = useState([])
```

**What happens here:**
- `AppProvider` is a component that wraps your app
- `children` is whatever components are wrapped inside
- Each `useState` creates independent state
- All state lives in this one component

```jsx
  // Actions - functions that modify state
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light')
  }

  const addToCart = (item) => {
    setCart([...cart, item])
  }
```

**What happens here:**
- Functions that modify state
- `toggleTheme` flips between 'light' and 'dark'
- `addToCart` creates NEW array with existing items + new item
- We spread `...cart` because state must be immutable

```jsx
  // Value object - EVERYTHING we want to share
  const value = {
    user,
    setUser,
    theme,
    toggleTheme,
    cart,
    addToCart,
    // ... all shared data and functions
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}
```

**What happens here:**
- `value` object contains ALL shared state and functions
- `AppContext.Provider` makes `value` available to all children
- **CRITICAL:** When ANY property in `value` changes, the ENTIRE object is recreated
- This causes ALL consumers to re-render (the main problem!)

```jsx
// Custom hook for easy access
export function useAppContext() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider')
  }
  return context
}
```

**What happens here:**
- Custom hook wraps `useContext`
- Throws error if used outside Provider (helpful debugging)
- Returns the `value` object we created

## 2.3 Using Context in Components

```jsx
function UserDisplay() {
  const { user } = useAppContext()  // Destructure what you need
  return <h1>Hello, {user.name}</h1>
}

function ThemeToggle() {
  const { theme, toggleTheme } = useAppContext()
  return (
    <button onClick={toggleTheme}>
      Current: {theme}
    </button>
  )
}
```

## 2.4 The Re-render Problem (IMPORTANT!)

```jsx
function CartButton() {
  const { cart, addToCart } = useAppContext()
  
  console.log('CartButton rendered')  // This logs on EVERY context change!
  
  return <button onClick={() => addToCart(item)}>Add</button>
}

function UserDisplay() {
  const { user } = useAppContext()
  
  console.log('UserDisplay rendered')  // This ALSO logs when cart changes!
  
  return <span>{user.name}</span>
}
```

**When you add to cart:**
```
Console:
CartButton rendered    ← Expected
UserDisplay rendered   ← WHY? UserDisplay only uses 'user'!
ThemeToggle rendered   ← WHY? ThemeToggle only uses 'theme'!
```

**Why does this happen?**

1. `addToCart` is called
2. `setCart([...cart, item])` creates new cart array
3. This triggers re-render of `AppProvider`
4. `AppProvider` creates a NEW `value` object
5. Even though `user` and `theme` didn't change, the `value` object is new
6. React sees new object → re-renders ALL consumers

**Memory visualization:**

```
Before addToCart:
value = { user: {...}, theme: 'light', cart: [] }
        ↑ Object at memory address 0x001

After addToCart:
value = { user: {...}, theme: 'light', cart: [newItem] }
        ↑ NEW Object at memory address 0x002

React: "0x001 !== 0x002, must re-render everything!"
```

---

# 3. Solution 2: Redux Toolkit

## 3.1 What is Redux?

Redux is a **predictable state container**:
- **Single source of truth** - One store holds all state
- **State is read-only** - Can only change via actions
- **Changes via pure functions** - Reducers are predictable

## 3.2 Redux Toolkit vs Plain Redux

**Plain Redux (old, painful):**
```js
// action types
const INCREMENT = 'INCREMENT'

// action creators
function increment() {
  return { type: INCREMENT }
}

// reducer
function counterReducer(state = { value: 0 }, action) {
  switch (action.type) {
    case INCREMENT:
      return { ...state, value: state.value + 1 }
    default:
      return state
  }
}

// store
import { createStore } from 'redux'
const store = createStore(counterReducer)
```

**Redux Toolkit (modern, simple):**
```js
import { createSlice, configureStore } from '@reduxjs/toolkit'

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1 }
  }
})

const store = configureStore({
  reducer: { counter: counterSlice.reducer }
})
```

## 3.3 Complete Code Breakdown

### Store Configuration

```js
// store/store.js

import { configureStore } from '@reduxjs/toolkit'
import counterReducer from './counterSlice'
import userReducer from './userSlice'
import themeReducer from './themeSlice'
import cartReducer from './cartSlice'
import productsReducer from './productsSlice'
```

**What happens here:**
- `configureStore` - RTK function that creates store with good defaults
- Import all reducers from slice files

```js
const store = configureStore({
  reducer: {
    counter: counterReducer,
    user: userReducer,
    theme: themeReducer,
    cart: cartReducer,
    products: productsReducer
  }
})
```

**What happens here:**
- Creates the Redux store
- `reducer` object maps slice names to their reducers
- Each key becomes a property in state: `state.counter`, `state.user`, etc.

**What `configureStore` does automatically:**
1. Combines reducers with `combineReducers`
2. Adds `redux-thunk` middleware (for async)
3. Enables Redux DevTools
4. Adds development checks for mutations

```js
export default store
```

### Counter Slice (Basic)

```js
// store/counterSlice.js

import { createSlice } from '@reduxjs/toolkit'
```

**What is `createSlice`?**
- Most important RTK function
- Creates: reducer + actions + action types in one go
- No more separate files for each!

```js
const counterSlice = createSlice({
  name: 'counter',
  initialState: {
    value: 0
  },
  reducers: {
    increment: (state) => {
      state.value = state.value + 1
    },
    decrement: (state) => {
      state.value = state.value - 1
    },
    incrementByAmount: (state, action) => {
      state.value = state.value + action.payload
    },
    reset: (state) => {
      state.value = 0
    }
  }
})
```

**Line-by-line:**

| Property | Purpose |
|----------|---------|
| `name: 'counter'` | Prefix for action types: `counter/increment` |
| `initialState` | Starting state when app loads |
| `reducers` | Object of reducer functions |

**Inside reducers:**

```js
increment: (state) => {
  state.value = state.value + 1  // Looks like mutation!
}
```

**WAIT! Isn't mutation bad?**

Yes, but RTK uses **Immer** library internally:

```js
// What you write:
state.value = state.value + 1

// What Immer does behind the scenes:
return {
  ...state,
  value: state.value + 1
}
```

**Immer:**
- Lets you write "mutating" code
- Internally creates immutable updates
- You get clean code + immutability benefits

```js
incrementByAmount: (state, action) => {
  state.value = state.value + action.payload
}
```

**What is `action.payload`?**

When you dispatch:
```js
dispatch(incrementByAmount(5))
```

Redux creates this action object:
```js
{
  type: 'counter/incrementByAmount',
  payload: 5  // Your argument becomes payload
}
```

```js
// Export actions for use in components
export const { increment, decrement, incrementByAmount, reset } = counterSlice.actions

// Export reducer for store
export default counterSlice.reducer
```

**What does `createSlice` return?**
```js
counterSlice = {
  name: 'counter',
  reducer: function(state, action) { ... },
  actions: {
    increment: function() { return { type: 'counter/increment' } },
    decrement: function() { return { type: 'counter/decrement' } },
    // ...
  },
  caseReducers: { ... },
  getInitialState: function() { ... }
}
```

### Cart Slice (Arrays)

```js
// store/cartSlice.js

import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: []
  },
  reducers: {
    addItem: (state, action) => {
      state.items.push(action.payload)  // push() works with Immer!
    },
    removeItem: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload)
    },
    clearCart: (state) => {
      state.items = []
    }
  }
})
```

**Array operations with Immer:**

| Operation | What You Write | What Happens |
|-----------|---------------|--------------|
| Add | `state.items.push(item)` | Creates new array with item |
| Remove | `state.items = state.items.filter(...)` | Creates filtered array |
| Update | `state.items[index] = newValue` | Creates new array with updated item |
| Clear | `state.items = []` | Replaces with empty array |

### Products Slice (Async CRUD)

```js
// store/productsSlice.js

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

const API_URL = 'https://jsonplaceholder.typicode.com/posts'
```

**What is `createAsyncThunk`?**
- Handles async operations (API calls)
- Automatically dispatches 3 actions:
  - `pending` - When request starts
  - `fulfilled` - When request succeeds
  - `rejected` - When request fails

```js
// READ - Fetch all products
export const fetchProducts = createAsyncThunk(
  'products/fetchAll',  // Action type prefix
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(API_URL + '?_limit=10')
      
      if (!response.ok) {
        throw new Error('Failed to fetch products')
      }
      
      const data = await response.json()
      return data  // This becomes action.payload in fulfilled
    } catch (error) {
      return rejectWithValue(error.message)  // This becomes action.payload in rejected
    }
  }
)
```

**Arguments explained:**

| Argument | Purpose |
|----------|---------|
| `'products/fetchAll'` | Action type prefix |
| `_` | First arg would be data passed when dispatching (unused here) |
| `{ rejectWithValue }` | Thunk API object with helper functions |

**What `createAsyncThunk` generates:**
```js
fetchProducts.pending   → 'products/fetchAll/pending'
fetchProducts.fulfilled → 'products/fetchAll/fulfilled'
fetchProducts.rejected  → 'products/fetchAll/rejected'
```

```js
// CREATE - Add new product
export const addProduct = createAsyncThunk(
  'products/add',
  async (newProduct, { rejectWithValue }) => {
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
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)
```

**Here `newProduct` is used:**
```js
// In component:
dispatch(addProduct({ title: 'New Item', price: 100 }))
//                   ↑ This becomes 'newProduct' parameter
```

```js
// UPDATE
export const updateProduct = createAsyncThunk(
  'products/update',
  async (updatedProduct, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/${updatedProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      })
      
      const data = await response.json()
      return data
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// DELETE
export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (productId, { rejectWithValue }) => {
    try {
      await fetch(`${API_URL}/${productId}`, {
        method: 'DELETE'
      })
      
      return productId  // Return ID so we know what to remove
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)
```

**Now the slice with `extraReducers`:**

```js
const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    loading: false,
    error: null,
    lastAction: null
  },
  reducers: {
    // Sync reducers (optional)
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
```

**Why `extraReducers` instead of `reducers`?**

| `reducers` | `extraReducers` |
|------------|-----------------|
| For actions defined in this slice | For actions defined elsewhere |
| Auto-generates action creators | Handles existing action types |
| Used for sync operations | Used for async thunks |

**Builder pattern:**
```js
builder
  .addCase(actionCreator, reducer)
  .addCase(actionCreator, reducer)
  .addCase(actionCreator, reducer)
```

Each `.addCase` handles one action type.

```js
      // ===== ADD =====
      .addCase(addProduct.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.loading = false
        state.items.unshift(action.payload)  // Add to beginning
        state.lastAction = 'Product added successfully!'
      })
      .addCase(addProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // ===== UPDATE =====
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload  // Replace item at index
        }
        state.lastAction = 'Product updated successfully!'
      })
      
      // ===== DELETE =====
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false
        state.items = state.items.filter(item => item.id !== action.payload)
        state.lastAction = 'Product deleted successfully!'
      })
  }
})
```

## 3.4 Using Redux in Components

### Provider Setup

```jsx
// main.jsx

import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import store from './store/store'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>
)
```

**What does `Provider` do?**
- Makes Redux store available to all components
- Uses React Context internally (but optimized!)
- Must wrap entire app

### Reading State with useSelector

```jsx
import { useSelector } from 'react-redux'

function Counter() {
  // Select specific piece of state
  const count = useSelector((state) => state.counter.value)
  
  return <div>{count}</div>
}
```

**How `useSelector` works:**

1. You pass a selector function: `(state) => state.counter.value`
2. Redux calls this function with entire state
3. Returns the selected value
4. **Subscribes** to store updates
5. Re-runs selector on every update
6. **Only re-renders if selected value changed** (shallow comparison)

**This is why Redux doesn't have Context's re-render problem!**

```jsx
// These components only re-render when THEIR data changes:

function UserDisplay() {
  const name = useSelector((state) => state.user.name)
  // Only re-renders when state.user.name changes
}

function CartCount() {
  const items = useSelector((state) => state.cart.items)
  // Only re-renders when state.cart.items changes
}
```

### Dispatching Actions with useDispatch

```jsx
import { useDispatch } from 'react-redux'
import { increment, decrement } from './store/counterSlice'

function Counter() {
  const dispatch = useDispatch()
  
  return (
    <>
      <button onClick={() => dispatch(increment())}>+</button>
      <button onClick={() => dispatch(decrement())}>-</button>
    </>
  )
}
```

**The Flow:**

```
1. User clicks button
       ↓
2. dispatch(increment()) is called
       ↓
3. Redux creates action: { type: 'counter/increment' }
       ↓
4. Action sent to store
       ↓
5. Store passes action to all reducers
       ↓
6. counterSlice reducer matches 'counter/increment'
       ↓
7. Reducer runs: state.value += 1
       ↓
8. Store updates state
       ↓
9. All useSelector hooks re-run
       ↓
10. Only affected components re-render
```

### Async Operations in Components

```jsx
import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { fetchProducts, addProduct, deleteProduct } from './store/productsSlice'

function Products() {
  const dispatch = useDispatch()
  const { items, loading, error } = useSelector((state) => state.products)
  
  // Fetch on mount
  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])
  
  // Add product
  const handleAdd = () => {
    dispatch(addProduct({ title: 'New Product' }))
  }
  
  // Delete product
  const handleDelete = (id) => {
    dispatch(deleteProduct(id))
  }
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.title}
          <button onClick={() => handleDelete(item.id)}>Delete</button>
        </li>
      ))}
    </ul>
  )
}
```

---

# 4. Solution 3: Zustand

## 4.1 What is Zustand?

Zustand (German for "state") is a minimal state management library:
- No Provider needed
- No boilerplate
- Just functions and hooks
- ~1KB bundle size

## 4.2 Complete Code Breakdown

### Counter Store

```js
// zustand/useCounterStore.js

import { create } from 'zustand'
```

**What is `create`?**
- The only function you need from Zustand
- Creates a store + hook in one

```js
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
```

**Line-by-line:**

```js
const useCounterStore = create((set) => ({
```

- `create` takes a function
- That function receives `set` (to update state)
- Returns an object with state + actions
- `useCounterStore` is a hook (notice `use` prefix)

```js
  value: 0,
```

- Initial state, just a property

```js
  increment: () => set((state) => ({ value: state.value + 1 })),
```

- `set` is like React's `setState`
- Can pass object: `set({ value: 5 })`
- Can pass function: `set((state) => ({ value: state.value + 1 }))`
- Only returns what changes (partial update)

```js
  reset: () => set({ value: 0 })
```

- Direct object when you don't need previous state

### Cart Store (Arrays)

```js
// zustand/useCartStore.js

import { create } from 'zustand'

const useCartStore = create((set) => ({
  // State
  items: [],

  // Actions
  addItem: (item) => set((state) => ({ 
    items: [...state.items, item]  // Spread to create new array
  })),
  
  removeItem: (itemId) => set((state) => ({ 
    items: state.items.filter(item => item.id !== itemId) 
  })),
  
  clearCart: () => set({ items: [] }),

  // Computed value (not state, but derived)
  getTotal: () => {
    const state = useCartStore.getState()  // Access state outside React
    return state.items.reduce((sum, item) => sum + (item.price || 0), 0)
  }
}))

export default useCartStore
```

**Important:** No Immer in Zustand by default!
```js
// WRONG - mutates state
addItem: (item) => set((state) => {
  state.items.push(item)  // ❌ Mutation!
  return state
})

// RIGHT - creates new array
addItem: (item) => set((state) => ({
  items: [...state.items, item]  // ✅ New array
}))
```

**`getState()` for access outside components:**
```js
// Anywhere in your code:
const currentItems = useCartStore.getState().items
```

### Products Store (Async CRUD)

```js
// zustand/useProductsStore.js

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

  // FETCH ALL - Just an async function!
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
```

**Compare to Redux:**

| Redux | Zustand |
|-------|---------|
| Create async thunk | Just write async function |
| Handle pending/fulfilled/rejected | Just use set() |
| 30+ lines | 15 lines |

```js
  // ADD
  addProduct: async (newProduct) => {
    set({ loading: true, error: null })
    
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      })
      
      const data = await response.json()
      set((state) => ({ 
        items: [data, ...state.items],  // Add to beginning
        loading: false,
        lastAction: 'Product added successfully!'
      }))
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  },

  // UPDATE
  updateProduct: async (updatedProduct) => {
    set({ loading: true, error: null })
    
    try {
      const response = await fetch(`${API_URL}/${updatedProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProduct)
      })
      
      const data = await response.json()
      set((state) => ({
        items: state.items.map(item => 
          item.id === data.id ? data : item
        ),
        loading: false,
        lastAction: 'Product updated successfully!'
      }))
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  },

  // DELETE
  deleteProduct: async (productId) => {
    set({ loading: true, error: null })
    
    try {
      await fetch(`${API_URL}/${productId}`, { method: 'DELETE' })
      
      set((state) => ({
        items: state.items.filter(item => item.id !== productId),
        loading: false,
        lastAction: 'Product deleted successfully!'
      }))
    } catch (error) {
      set({ error: error.message, loading: false })
    }
  }
}))

export default useProductsStore
```

**Using `get` parameter:**

```js
const useStore = create((set, get) => ({
  items: [],
  
  doSomething: () => {
    const currentItems = get().items  // Access current state
    // ... do something with currentItems
    set({ items: [...currentItems, newItem] })
  }
}))
```

## 4.3 Using Zustand in Components

### No Provider Needed!

```jsx
// App.jsx - NO PROVIDER WRAPPER!
function App() {
  return (
    <div>
      <Counter />
      <Cart />
    </div>
  )
}
```

### Selecting State

```jsx
import useCounterStore from './zustand/useCounterStore'

function Counter() {
  // Select specific state (re-renders only when this changes)
  const count = useCounterStore((state) => state.value)
  const increment = useCounterStore((state) => state.increment)
  
  return (
    <div>
      <span>{count}</span>
      <button onClick={increment}>+</button>
    </div>
  )
}
```

**Selective subscriptions (like Redux!):**
```jsx
// Only re-renders when 'value' changes
const count = useCounterStore((state) => state.value)

// Only re-renders when 'items' changes
const items = useCartStore((state) => state.items)
```

### Multiple Selectors

```jsx
function CartSummary() {
  // Each selector = separate subscription
  const items = useCartStore((state) => state.items)
  const clearCart = useCartStore((state) => state.clearCart)
  
  // Alternative: select multiple at once
  const { items, clearCart } = useCartStore((state) => ({
    items: state.items,
    clearCart: state.clearCart
  }))
  
  return (
    <div>
      <span>{items.length} items</span>
      <button onClick={clearCart}>Clear</button>
    </div>
  )
}
```

### Async Operations

```jsx
import { useEffect } from 'react'
import useProductsStore from './zustand/useProductsStore'

function Products() {
  const items = useProductsStore((state) => state.items)
  const loading = useProductsStore((state) => state.loading)
  const error = useProductsStore((state) => state.error)
  const fetchProducts = useProductsStore((state) => state.fetchProducts)
  const deleteProduct = useProductsStore((state) => state.deleteProduct)
  
  useEffect(() => {
    fetchProducts()  // Just call it! No dispatch needed
  }, [])
  
  if (loading) return <div>Loading...</div>
  if (error) return <div>Error: {error}</div>
  
  return (
    <ul>
      {items.map(item => (
        <li key={item.id}>
          {item.title}
          <button onClick={() => deleteProduct(item.id)}>Delete</button>
        </li>
      ))}
    </ul>
  )
}
```

---

# 5. File-by-File Code Breakdown

## 5.1 Store Files Summary

| File | Purpose | Key Functions |
|------|---------|---------------|
| `store/store.js` | Redux store config | `configureStore` |
| `store/counterSlice.js` | Counter logic | increment, decrement, reset |
| `store/userSlice.js` | User data | setName, updateUser |
| `store/themeSlice.js` | Theme toggle | toggleTheme |
| `store/cartSlice.js` | Shopping cart | addItem, removeItem, clearCart |
| `store/productsSlice.js` | Products CRUD | fetchProducts, addProduct, updateProduct, deleteProduct |

## 5.2 Zustand Store Files Summary

| File | Purpose | Key Functions |
|------|---------|---------------|
| `zustand/useCounterStore.js` | Counter | increment, decrement, reset |
| `zustand/useUserStore.js` | User data | setName, updateUser |
| `zustand/useThemeStore.js` | Theme | toggleTheme |
| `zustand/useCartStore.js` | Cart | addItem, removeItem, clearCart |
| `zustand/useProductsStore.js` | Products | fetchProducts, addProduct, updateProduct, deleteProduct |

---

# 6. Deep Concepts

## 6.1 Immutability

**What is immutability?**
Never modify existing data. Always create new copies.

**Why?**
```js
// React compares by reference
const obj1 = { name: 'Usama' }
const obj2 = obj1

obj2.name = 'Ali'

console.log(obj1 === obj2)  // true (same reference)
console.log(obj1.name)      // 'Ali' (obj1 also changed!)

// React: "Same reference? No re-render needed."
// But data changed! UI is now wrong.
```

**Correct immutable update:**
```js
const obj1 = { name: 'Usama' }
const obj2 = { ...obj1, name: 'Ali' }  // New object

console.log(obj1 === obj2)  // false (different references)
console.log(obj1.name)      // 'Usama' (unchanged)
console.log(obj2.name)      // 'Ali'

// React: "Different reference? Re-render!"
```

## 6.2 Shallow vs Deep Comparison

**Shallow (what React/Redux uses):**
```js
// Only compares first level
const prev = { user: { name: 'Usama' } }
const next = { user: { name: 'Usama' } }

prev === next  // false (different object references)
prev.user === next.user  // Could be true or false depending on how created
```

**Deep (expensive, not used by default):**
```js
// Compares all nested values
JSON.stringify(prev) === JSON.stringify(next)  // true
// But this is slow for large objects!
```

## 6.3 Redux Middleware

**What is middleware?**
Functions that intercept actions before they reach reducers.

```
Action → Middleware → Middleware → Reducer → State
```

**Built-in middleware in RTK:**
1. `redux-thunk` - Allows async actions
2. Immutability check - Warns if you mutate state
3. Serializability check - Warns if state contains non-serializable values

**How thunk middleware works:**
```js
// Without thunk:
dispatch({ type: 'INCREMENT' })  // Only objects allowed

// With thunk:
dispatch(async (dispatch, getState) => {
  const data = await fetch('/api')
  dispatch({ type: 'SET_DATA', payload: data })
})  // Functions allowed!
```

## 6.4 Selector Memoization

**Problem:**
```jsx
function ProductList() {
  // Creates new array every render!
  const expensiveProducts = useSelector((state) => 
    state.products.items.filter(p => p.price > 100)
  )
}
```

**Solution with createSelector (reselect):**
```js
import { createSelector } from '@reduxjs/toolkit'

const selectProducts = (state) => state.products.items

const selectExpensiveProducts = createSelector(
  [selectProducts],
  (products) => products.filter(p => p.price > 100)
)

// In component:
const expensiveProducts = useSelector(selectExpensiveProducts)
// Only recalculates when products change!
```

## 6.5 Zustand Middleware

```js
import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

const useStore = create(
  devtools(
    persist(
      (set) => ({
        count: 0,
        increment: () => set((state) => ({ count: state.count + 1 }))
      }),
      { name: 'counter-storage' }  // localStorage key
    )
  )
)
```

**Available middleware:**
- `devtools` - Redux DevTools support
- `persist` - Persist state to localStorage
- `immer` - Use Immer for mutations
- `subscribeWithSelector` - Subscribe to specific state changes

---

# 7. Pros and Cons Comparison

## 7.1 Context API

### Pros ✅
| Pro | Explanation |
|-----|-------------|
| Built into React | No extra dependencies |
| Simple to understand | Just Provider and useContext |
| Good for small apps | Quick setup |
| Good for rarely-changing data | Theme, locale, auth |

### Cons ❌
| Con | Explanation |
|-----|-------------|
| Re-renders all consumers | Major performance issue |
| No built-in async handling | Manual loading/error states |
| No DevTools | Hard to debug |
| Becomes messy at scale | Multiple contexts needed |

### Best For:
- Small applications
- Static or rarely-changing data
- Theme/locale/auth status

## 7.2 Redux Toolkit

### Pros ✅
| Pro | Explanation |
|-----|-------------|
| Selective re-renders | useSelector optimizes automatically |
| Powerful DevTools | Time travel, action log, state diff |
| Predictable | Single source of truth |
| Great ecosystem | Middleware, RTK Query, etc. |
| Battle-tested | Used by Netflix, Instagram, etc. |
| TypeScript support | Excellent type inference |

### Cons ❌
| Con | Explanation |
|-----|-------------|
| Learning curve | Many concepts to learn |
| Boilerplate | Still more code than Zustand |
| Bundle size | ~11KB |
| Overkill for small apps | Too much setup |

### Best For:
- Large applications
- Teams that need debugging tools
- Complex state logic
- Apps needing middleware

## 7.3 Zustand

### Pros ✅
| Pro | Explanation |
|-----|-------------|
| Minimal boilerplate | Just create() and you're done |
| No Provider | Cleaner component tree |
| Simple async | Just use async/await |
| Tiny bundle | ~1KB |
| Selective re-renders | Like Redux |
| Easy to learn | 5 minute learning curve |

### Cons ❌
| Con | Explanation |
|-----|-------------|
| Smaller ecosystem | Less middleware/tools |
| DevTools as middleware | Not built-in |
| Less structured | Can lead to messy code |
| No Immer by default | Manual immutability |

### Best For:
- Small to medium apps
- Projects needing simplicity
- Prototypes and MVPs
- Developers who dislike boilerplate

## 7.4 Quick Comparison Table

| Feature | Context | Redux Toolkit | Zustand |
|---------|---------|---------------|---------|
| Bundle Size | 0 KB | ~11 KB | ~1 KB |
| Boilerplate | Low | Medium | Very Low |
| Learning Curve | Easy | Medium | Easy |
| Re-render Control | Poor | Excellent | Excellent |
| DevTools | None | Excellent | Middleware |
| Async Handling | Manual | createAsyncThunk | Native async |
| TypeScript | Good | Excellent | Good |
| Provider Required | Yes | Yes | No |
| Best For | Small apps | Large apps | Medium apps |

---

# 8. Interview Questions & Answers

## Basic Questions

### Q1: What is state management and why do we need it?

**Answer:**
State management is a way to handle data that changes over time in an application. We need it because:

1. **Avoid prop drilling** - Passing data through many component levels is tedious and error-prone
2. **Share state** - Multiple components need access to the same data
3. **Predictability** - Centralized state is easier to debug and understand
4. **Performance** - Proper state management prevents unnecessary re-renders

**Example:**
Without state management, if a Header and Footer both need user data, you'd pass it through every component in between. With state management, both can access it directly.

---

### Q2: What is the difference between Context API and Redux?

**Answer:**

| Aspect | Context | Redux |
|--------|---------|-------|
| **Re-renders** | All consumers re-render on any change | Only affected components re-render |
| **DevTools** | None | Powerful debugging tools |
| **Async** | Manual handling | Built-in createAsyncThunk |
| **Middleware** | Not available | Extensible middleware system |
| **Scale** | Good for small apps | Designed for large apps |

**Key difference:** Context triggers re-renders for ALL consumers when ANY part of the context changes. Redux's useSelector only re-renders components when their selected data changes.

---

### Q3: What is a Redux slice?

**Answer:**
A slice is a collection of Redux reducer logic and actions for a single feature. It's created using `createSlice` from Redux Toolkit.

```js
const counterSlice = createSlice({
  name: 'counter',        // Slice name (used in action types)
  initialState: { value: 0 },  // Starting state
  reducers: {             // Reducer functions
    increment: (state) => { state.value += 1 }
  }
})
```

A slice generates:
- Reducer function
- Action creators
- Action types

This replaces the need for separate action type constants, action creator files, and reducer files.

---

### Q4: How does useSelector prevent unnecessary re-renders?

**Answer:**
useSelector uses **reference equality** checking:

1. When store updates, useSelector re-runs the selector function
2. Compares new result with previous result using `===`
3. Only triggers re-render if result is different

```jsx
// This component only re-renders when state.counter.value changes
function Counter() {
  const count = useSelector((state) => state.counter.value)
  return <div>{count}</div>
}
```

Even if other parts of state change (like cart or user), this component won't re-render because `count` reference stays the same.

---

### Q5: What is createAsyncThunk and why use it?

**Answer:**
createAsyncThunk is a Redux Toolkit function that handles async operations by automatically dispatching lifecycle actions.

```js
const fetchUsers = createAsyncThunk('users/fetch', async () => {
  const response = await fetch('/api/users')
  return response.json()
})
```

It automatically dispatches:
- `users/fetch/pending` - When request starts
- `users/fetch/fulfilled` - When request succeeds (with data)
- `users/fetch/rejected` - When request fails (with error)

**Why use it:**
- Standardized loading/error handling
- Works with Redux DevTools
- Handles promise rejections properly
- Integrates with extraReducers

---

### Q6: Explain the Redux data flow.

**Answer:**
Redux follows a unidirectional data flow:

```
1. User interacts (clicks button)
           ↓
2. Component dispatches action
   dispatch(increment())
           ↓
3. Action object created
   { type: 'counter/increment' }
           ↓
4. Reducer receives action
   (state, action) => newState
           ↓
5. Store updates state
           ↓
6. useSelector detects change
           ↓
7. Component re-renders with new data
```

This one-way flow makes state changes predictable and debuggable.

---

## Intermediate Questions

### Q7: What is Immer and how does Redux Toolkit use it?

**Answer:**
Immer is a library that lets you write "mutating" code that produces immutable updates.

**Without Immer:**
```js
// Must spread and create new objects
return {
  ...state,
  user: {
    ...state.user,
    address: {
      ...state.user.address,
      city: 'New York'
    }
  }
}
```

**With Immer (RTK default):**
```js
// Write mutations, Immer handles immutability
state.user.address.city = 'New York'
```

Redux Toolkit includes Immer automatically. When you "mutate" state in reducers, Immer intercepts it and creates proper immutable updates behind the scenes.

---

### Q8: What is the difference between reducers and extraReducers in createSlice?

**Answer:**

| reducers | extraReducers |
|----------|---------------|
| Defines actions **owned** by this slice | Handles actions from **other** slices or thunks |
| Auto-generates action creators | No action creators generated |
| For synchronous operations | For async thunk lifecycle actions |

```js
createSlice({
  reducers: {
    // This slice's own actions
    setLoading: (state, action) => { state.loading = action.payload }
  },
  extraReducers: (builder) => {
    // Actions from createAsyncThunk
    builder.addCase(fetchUsers.fulfilled, (state, action) => {
      state.users = action.payload
    })
  }
})
```

---

### Q9: How is Zustand different from Redux?

**Answer:**

| Aspect | Redux | Zustand |
|--------|-------|---------|
| **Setup** | Provider + configureStore | Just create() |
| **Boilerplate** | createSlice, actions, reducers | State + functions in one object |
| **Actions** | dispatch(action()) | Call function directly |
| **Async** | createAsyncThunk + extraReducers | Just async/await |
| **Bundle size** | ~11KB | ~1KB |
| **Learning curve** | Steeper | Very gentle |

**Zustand example:**
```js
const useStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 }))
}))

// Usage - no dispatch!
const increment = useStore((state) => state.increment)
increment()
```

---

### Q10: How do you handle side effects in Redux?

**Answer:**
Side effects (API calls, logging, etc.) are handled through:

1. **createAsyncThunk** - For API calls
```js
const fetchData = createAsyncThunk('data/fetch', async () => {
  return await api.getData()
})
```

2. **Middleware** - For custom logic
```js
const loggerMiddleware = (store) => (next) => (action) => {
  console.log('Dispatching:', action)
  return next(action)
}
```

3. **RTK Query** - For data fetching (advanced)
```js
const api = createApi({
  endpoints: (builder) => ({
    getUsers: builder.query({ query: () => '/users' })
  })
})
```

---

## Advanced Questions

### Q11: What is Redux middleware and how does it work?

**Answer:**
Middleware is a function that intercepts actions between dispatch and reducer.

**Signature:**
```js
const middleware = (store) => (next) => (action) => {
  // Do something before
  const result = next(action)  // Pass to next middleware/reducer
  // Do something after
  return result
}
```

**The chain:**
```
dispatch(action)
    ↓
middleware1 (can modify/block/delay action)
    ↓
middleware2
    ↓
reducer
    ↓
new state
```

**Example - Thunk middleware simplified:**
```js
const thunkMiddleware = (store) => (next) => (action) => {
  if (typeof action === 'function') {
    // It's a thunk - call it with dispatch and getState
    return action(store.dispatch, store.getState)
  }
  // It's a normal action - pass through
  return next(action)
}
```

---

### Q12: How would you optimize a Redux application?

**Answer:**

1. **Memoized selectors with createSelector:**
```js
const selectExpensiveData = createSelector(
  [selectItems],
  (items) => items.filter(/* expensive operation */)
)
```

2. **Normalize state structure:**
```js
// Bad - nested
{ posts: [{ id: 1, comments: [...] }] }

// Good - normalized
{ 
  posts: { byId: { 1: {...} }, allIds: [1] },
  comments: { byId: {...}, allIds: [...] }
}
```

3. **Split selectors:**
```js
// Bad - selects too much
const everything = useSelector((state) => state)

// Good - select only what you need
const name = useSelector((state) => state.user.name)
```

4. **Batch updates:**
```js
import { batch } from 'react-redux'

batch(() => {
  dispatch(action1())
  dispatch(action2())
})
```

---

### Q13: What is the Context re-render problem and how do you solve it?

**Answer:**
**The problem:** When ANY value in context changes, ALL consumers re-render.

```jsx
const value = { user, theme, cart }  // New object every render
<Context.Provider value={value}>     // All children re-render!
```

**Solutions:**

1. **Split contexts:**
```jsx
<UserContext.Provider value={user}>
  <ThemeContext.Provider value={theme}>
    <CartContext.Provider value={cart}>
```

2. **Memoize value:**
```jsx
const value = useMemo(() => ({ user, theme }), [user, theme])
```

3. **Use state management library:**
Redux and Zustand both solve this with selective subscriptions.

---

### Q14: Explain Zustand's subscription model.

**Answer:**
Zustand uses a publish-subscribe pattern:

1. **Store creation:**
```js
const useStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 }))
}))
```

2. **Component subscribes:**
```js
const count = useStore((state) => state.count)
// Component now subscribes to 'count' changes only
```

3. **On state change:**
- Store notifies all subscribers
- Each subscriber runs its selector
- If selected value changed → component re-renders
- If selected value same → no re-render

**Key insight:** The selector function determines what triggers re-renders, not the entire state.

---

### Q15: When would you choose Redux over Zustand or vice versa?

**Answer:**

**Choose Redux when:**
- Large team needs strict conventions
- Complex state with many interdependencies
- Need powerful debugging (time travel, action log)
- Using RTK Query for data fetching
- Enterprise application

**Choose Zustand when:**
- Small to medium application
- Team prefers minimal boilerplate
- Need quick prototyping
- Bundle size is critical
- Simple async operations

**Choose Context when:**
- Very small app
- Only need theme/locale
- Data changes rarely
- No performance concerns

---

### Q16: How does Redux DevTools work?

**Answer:**
Redux DevTools records every action and state change:

**Features:**
1. **Action Log** - See every dispatched action
2. **State Diff** - See what changed in state
3. **Time Travel** - Jump to any previous state
4. **Action Replay** - Replay actions in sequence
5. **Export/Import** - Save and load state

**How it works:**
```js
// configureStore automatically enables DevTools
const store = configureStore({
  reducer: rootReducer
  // DevTools connected automatically in development
})
```

For Zustand:
```js
import { devtools } from 'zustand/middleware'

const useStore = create(devtools((set) => ({
  // ...
})))
```

---

### Q17: What is RTK Query and how does it compare to createAsyncThunk?

**Answer:**

**createAsyncThunk:**
- Manual cache management
- Write loading/error/success handling
- Manual refetching logic

**RTK Query:**
- Automatic caching
- Automatic loading states
- Automatic refetching
- Cache invalidation

```js
// RTK Query
const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: () => 'users'
    }),
    addUser: builder.mutation({
      query: (user) => ({
        url: 'users',
        method: 'POST',
        body: user
      })
    })
  })
})

// Auto-generated hooks!
const { useGetUsersQuery, useAddUserMutation } = api
```

**In component:**
```jsx
function Users() {
  const { data, isLoading, error } = useGetUsersQuery()
  // No useEffect needed!
}
```

---

### Q18: How do you persist state across page reloads?

**Answer:**

**Zustand with persist:**
```js
import { persist } from 'zustand/middleware'

const useStore = create(
  persist(
    (set) => ({
      count: 0,
      increment: () => set((state) => ({ count: state.count + 1 }))
    }),
    {
      name: 'counter-storage',  // localStorage key
      partialize: (state) => ({ count: state.count })  // Only persist count
    }
  )
)
```

**Redux with redux-persist:**
```js
import { persistStore, persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage'

const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['user', 'settings']  // Only persist these
}

const persistedReducer = persistReducer(persistConfig, rootReducer)
```

---

### Q19: How do you test Redux code?

**Answer:**

**Testing reducers (pure functions):**
```js
import counterReducer, { increment } from './counterSlice'

test('should increment value', () => {
  const initialState = { value: 0 }
  const action = increment()
  const result = counterReducer(initialState, action)
  expect(result.value).toBe(1)
})
```

**Testing async thunks:**
```js
import { fetchUsers } from './usersSlice'

test('fetchUsers should fetch and store users', async () => {
  const dispatch = jest.fn()
  const getState = jest.fn()
  
  await fetchUsers()(dispatch, getState, undefined)
  
  expect(dispatch).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'users/fetchAll/pending' })
  )
})
```

**Testing components with Redux:**
```jsx
import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'

const renderWithRedux = (component, initialState) => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: initialState
  })
  return render(<Provider store={store}>{component}</Provider>)
}
```

---

### Q20: What are the common mistakes when using Redux?

**Answer:**

1. **Mutating state directly:**
```js
// WRONG
state.items.push(item)

// RIGHT (in RTK)
state.items.push(item)  // OK because Immer
// OR
return { ...state, items: [...state.items, item] }
```

2. **Storing non-serializable values:**
```js
// WRONG
{ date: new Date(), func: () => {} }

// RIGHT
{ date: '2024-01-01', funcResult: null }
```

3. **Over-fetching with useSelector:**
```js
// WRONG - re-renders on ANY state change
const state = useSelector((state) => state)

// RIGHT - only re-renders when user changes
const user = useSelector((state) => state.user)
```

4. **Creating new references in selectors:**
```js
// WRONG - creates new array every time
const items = useSelector((state) => 
  state.items.filter(i => i.active)
)

// RIGHT - use createSelector for memoization
const selectActiveItems = createSelector(
  [(state) => state.items],
  (items) => items.filter(i => i.active)
)
```

5. **Not handling all async states:**
```js
// WRONG - only handles success
extraReducers: {
  [fetchData.fulfilled]: (state, action) => {
    state.data = action.payload
  }
}

// RIGHT - handle pending and rejected too
extraReducers: (builder) => {
  builder
    .addCase(fetchData.pending, (state) => { state.loading = true })
    .addCase(fetchData.fulfilled, (state, action) => {
      state.loading = false
      state.data = action.payload
    })
    .addCase(fetchData.rejected, (state, action) => {
      state.loading = false
      state.error = action.payload
    })
}
```

---

# 9. Common Mistakes & How to Avoid

## 9.1 Context Mistakes

| Mistake | Problem | Solution |
|---------|---------|----------|
| Single giant context | All consumers re-render | Split into multiple contexts |
| Not memoizing value | Unnecessary re-renders | Use useMemo |
| Using for frequent updates | Performance issues | Use Redux/Zustand |

## 9.2 Redux Mistakes

| Mistake | Problem | Solution |
|---------|---------|----------|
| Selecting entire state | Re-renders on any change | Select specific values |
| Creating objects in selectors | New reference each time | Use createSelector |
| Not using RTK | Lots of boilerplate | Always use Redux Toolkit |
| Storing functions in state | Serialization errors | Keep state serializable |

## 9.3 Zustand Mistakes

| Mistake | Problem | Solution |
|---------|---------|----------|
| Mutating state | Updates don't trigger re-render | Always return new objects |
| Selecting entire store | Unnecessary re-renders | Select specific values |
| Not using middleware | No persistence/DevTools | Add persist/devtools middleware |

---

# 10. Best Practices

## 10.1 General Best Practices

1. **Keep state minimal** - Only store what you need
2. **Normalize nested data** - Flatten deeply nested structures
3. **Colocate state** - Keep state close to where it's used
4. **Use TypeScript** - Type safety prevents many bugs

## 10.2 Redux Best Practices

1. **One slice per feature** - Organize by domain
2. **Use createSelector** - For derived/computed data
3. **Handle all async states** - pending, fulfilled, rejected
4. **Use RTK Query** - For server state management

## 10.3 Zustand Best Practices

1. **Small focused stores** - Don't put everything in one store
2. **Use middleware** - devtools, persist as needed
3. **Separate concerns** - UI state vs server state
4. **Use immer middleware** - If you prefer mutations

## 10.4 Folder Structure

```
src/
├── store/          # Redux
│   ├── index.js
│   ├── hooks.js    # Typed hooks
│   └── slices/
│       ├── userSlice.js
│       └── cartSlice.js
├── zustand/        # Zustand (alternative)
│   ├── useUserStore.js
│   └── useCartStore.js
├── hooks/          # Custom hooks
├── components/     # UI components
└── pages/          # Page components
```

---

# Quick Reference Card

## Redux Toolkit

```js
// Create slice
const slice = createSlice({
  name: 'feature',
  initialState: {},
  reducers: {
    action: (state, action) => { /* update state */ }
  },
  extraReducers: (builder) => {
    builder.addCase(asyncAction.fulfilled, (state, action) => {})
  }
})

// Create async thunk
const asyncAction = createAsyncThunk('type', async (arg) => {
  return await fetchData(arg)
})

// In component
const data = useSelector((state) => state.feature.data)
const dispatch = useDispatch()
dispatch(action(payload))
```

## Zustand

```js
// Create store
const useStore = create((set, get) => ({
  data: null,
  setData: (data) => set({ data }),
  asyncAction: async () => {
    const data = await fetchData()
    set({ data })
  }
}))

// In component
const data = useStore((state) => state.data)
const setData = useStore((state) => state.setData)
setData(newData)
```

---

**You are now ready to shut down any interviewer! 🚀**

Remember:
- Understand the **WHY** behind each concept
- Practice coding without looking at references
- Be able to explain trade-offs
- Know when to use each solution

Good luck! 💪
