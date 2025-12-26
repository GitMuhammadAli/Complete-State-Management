import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <div className="page">
      <h1>🎓 Redux Toolkit Tutorial</h1>
      
      <p style={{ marginBottom: '20px', fontSize: '18px' }}>
        Welcome! This project demonstrates Redux Toolkit concepts with practical examples.
      </p>

      <h2>📚 What You'll Learn</h2>
      
      <div style={{ marginBottom: '30px' }}>
        <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px', marginBottom: '15px' }}>
          <h3 style={{ marginBottom: '10px' }}>1. Context vs Redux</h3>
          <p>See the re-render difference between Context API and Redux side by side.</p>
          <Link to="/context">
            <button className="primary" style={{ marginTop: '10px' }}>Go to Context Demo →</button>
          </Link>
        </div>

        <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px', marginBottom: '15px' }}>
          <h3 style={{ marginBottom: '10px' }}>2. Redux Basics</h3>
          <p>Learn slices, actions, reducers, useSelector, and useDispatch.</p>
          <Link to="/redux">
            <button className="primary" style={{ marginTop: '10px' }}>Go to Redux Demo →</button>
          </Link>
        </div>

        <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '8px', marginBottom: '15px' }}>
          <h3 style={{ marginBottom: '10px' }}>3. Redux Async CRUD</h3>
          <p>Learn createAsyncThunk for API calls with loading and error states.</p>
          <Link to="/crud">
            <button className="primary" style={{ marginTop: '10px' }}>Go to Redux CRUD →</button>
          </Link>
        </div>

        <div style={{ padding: '15px', background: '#fff3e0', borderRadius: '8px', marginBottom: '15px' }}>
          <h3 style={{ marginBottom: '10px' }}>4. 🐻 Zustand Basics</h3>
          <p>Learn Zustand - a simpler alternative to Redux with zero boilerplate.</p>
          <Link to="/zustand">
            <button className="primary" style={{ marginTop: '10px' }}>Go to Zustand Demo →</button>
          </Link>
        </div>

        <div style={{ padding: '15px', background: '#fff3e0', borderRadius: '8px', marginBottom: '15px' }}>
          <h3 style={{ marginBottom: '10px' }}>5. 🐻 Zustand Async CRUD</h3>
          <p>See how easy async operations are with Zustand - no thunks needed!</p>
          <Link to="/zustand-crud">
            <button className="primary" style={{ marginTop: '10px' }}>Go to Zustand CRUD →</button>
          </Link>
        </div>
      </div>

      <h2>🗂️ Project Structure</h2>
      <pre style={{ 
        background: '#1e1e1e', 
        color: '#00ff00', 
        padding: '20px', 
        borderRadius: '8px',
        overflow: 'auto',
        fontSize: '14px'
      }}>
{`src/
├── store/                    # Redux
│   ├── store.js              # Main store configuration
│   ├── counterSlice.js       # Counter state & actions
│   ├── userSlice.js          # User state & actions  
│   ├── themeSlice.js         # Theme state & actions
│   ├── cartSlice.js          # Cart state & actions
│   └── productsSlice.js      # Products CRUD with async
├── zustand/                  # Zustand stores
│   ├── useCounterStore.js    # Counter store
│   ├── useUserStore.js       # User store
│   ├── useThemeStore.js      # Theme store
│   ├── useCartStore.js       # Cart store
│   └── useProductsStore.js   # Products CRUD store
├── context/
│   └── AppContext.jsx        # Context API example
├── pages/
│   ├── HomePage.jsx          # This page
│   ├── ContextDemo.jsx       # Context vs Redux
│   ├── ReduxDemo.jsx         # Redux basics
│   ├── CrudDemo.jsx          # Redux async
│   ├── ZustandDemo.jsx       # Zustand basics
│   └── ZustandCrudDemo.jsx   # Zustand async
└── App.jsx                   # Main app with routing`}
      </pre>

      <h2 style={{ marginTop: '30px' }}>💡 Key Concepts</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '15px' }}>
        <thead>
          <tr style={{ background: '#007bff', color: 'white' }}>
            <th style={{ padding: '12px', textAlign: 'left' }}>Concept</th>
            <th style={{ padding: '12px', textAlign: 'left' }}>What It Does</th>
          </tr>
        </thead>
        <tbody>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '12px' }}><strong>Store</strong></td>
            <td style={{ padding: '12px' }}>Holds all your app's state in one place</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd', background: '#f9f9f9' }}>
            <td style={{ padding: '12px' }}><strong>Slice</strong></td>
            <td style={{ padding: '12px' }}>A piece of store with its reducers and actions</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '12px' }}><strong>Action</strong></td>
            <td style={{ padding: '12px' }}>Message describing what happened</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd', background: '#f9f9f9' }}>
            <td style={{ padding: '12px' }}><strong>Reducer</strong></td>
            <td style={{ padding: '12px' }}>Function that updates state based on action</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd' }}>
            <td style={{ padding: '12px' }}><strong>useSelector</strong></td>
            <td style={{ padding: '12px' }}>Hook to read data from store</td>
          </tr>
          <tr style={{ borderBottom: '1px solid #ddd', background: '#f9f9f9' }}>
            <td style={{ padding: '12px' }}><strong>useDispatch</strong></td>
            <td style={{ padding: '12px' }}>Hook to send actions to store</td>
          </tr>
          <tr>
            <td style={{ padding: '12px' }}><strong>createAsyncThunk</strong></td>
            <td style={{ padding: '12px' }}>Helper for async operations (API calls)</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export default HomePage
