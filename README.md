# Redux Toolkit & Zustand Tutorial

A hands-on tutorial project to learn Redux Toolkit and Zustand with React.

## 🚀 Quick Start

### Step 1: Extract the project

Extract the zip file to your preferred location.

### Step 2: Open terminal in the project folder

```bash
cd redux-tutorial
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Run the development server

```bash
npm run dev
```

### Step 5: Open in browser

Go to: `http://localhost:5173`

---

## 📚 What's Inside

### Page 1: Context vs Redux Demo
See the re-render problem with Context API vs Redux side by side.

### Page 2: Redux Basics
Learn the fundamentals: Counter, User, Theme, Cart slices.

### Page 3: Redux CRUD Demo
Complete async operations with createAsyncThunk.

### Page 4: 🐻 Zustand Basics
Learn Zustand - simpler alternative to Redux.

### Page 5: 🐻 Zustand CRUD
See how easy async is with Zustand - no thunks needed!

---

## 🗂️ Project Structure

```
src/
├── store/                    # Redux
│   ├── store.js              # Main store configuration
│   ├── counterSlice.js       # Counter state & actions
│   ├── userSlice.js          # User state & actions  
│   ├── themeSlice.js         # Theme state & actions
│   ├── cartSlice.js          # Cart state & actions
│   └── productsSlice.js      # Products CRUD with async
│
├── zustand/                  # Zustand stores
│   ├── useCounterStore.js    # Counter store
│   ├── useUserStore.js       # User store
│   ├── useThemeStore.js      # Theme store
│   ├── useCartStore.js       # Cart store
│   └── useProductsStore.js   # Products CRUD store
│
├── context/
│   └── AppContext.jsx        # Context API for comparison
│
├── pages/
│   ├── HomePage.jsx          # Welcome page
│   ├── ContextDemo.jsx       # Context vs Redux
│   ├── ReduxDemo.jsx         # Redux basics
│   ├── CrudDemo.jsx          # Redux async
│   ├── ZustandDemo.jsx       # Zustand basics
│   └── ZustandCrudDemo.jsx   # Zustand async
│
├── App.jsx                   # Main app with routing
├── main.jsx                  # Entry point
└── index.css                 # Styles
```

---

## 💡 Redux vs Zustand Quick Comparison

| Feature | Redux Toolkit | Zustand |
|---------|--------------|---------|
| Setup | configureStore + Provider | create() - done! |
| Boilerplate | createSlice, actions, reducers | Just state + functions |
| Update State | dispatch(action()) | action() directly |
| Async | createAsyncThunk + extraReducers | Just async/await |
| Bundle Size | ~11KB | ~1KB |
| DevTools | Built-in | Middleware available |

---

## 📖 Code Examples

### Redux Toolkit
```js
// Create slice
const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1 }
  }
})

// Use in component
const count = useSelector((state) => state.counter.value)
const dispatch = useDispatch()
dispatch(increment())
```

### Zustand
```js
// Create store
const useCounterStore = create((set) => ({
  value: 0,
  increment: () => set((state) => ({ value: state.value + 1 }))
}))

// Use in component (no Provider needed!)
const count = useCounterStore((state) => state.value)
const increment = useCounterStore((state) => state.increment)
increment()  // Just call it!
```

---

## 🎯 When to Use What?

| Use Case | Recommendation |
|----------|----------------|
| Small app, simple state | Context API |
| Medium app, want simplicity | Zustand |
| Large app, need DevTools | Redux Toolkit |
| Team already knows Redux | Redux Toolkit |
| Want minimal boilerplate | Zustand |

---

## 📖 Resources

- [Redux Toolkit Docs](https://redux-toolkit.js.org/)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [React Redux Docs](https://react-redux.js.org/)

---

Happy Learning! 🎉
