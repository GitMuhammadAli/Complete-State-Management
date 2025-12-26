import { Routes, Route, NavLink } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ContextDemo from './pages/ContextDemo'
import ReduxDemo from './pages/ReduxDemo'
import CrudDemo from './pages/CrudDemo'
import ZustandDemo from './pages/ZustandDemo'
import ZustandCrudDemo from './pages/ZustandCrudDemo'

function App() {
  return (
    <div className="app">
      <nav className="nav">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : undefined}>
          🏠 Home
        </NavLink>
        <NavLink to="/context" className={({ isActive }) => isActive ? 'active' : undefined}>
          📦 Context
        </NavLink>
        <NavLink to="/redux" className={({ isActive }) => isActive ? 'active' : undefined}>
          🔄 Redux
        </NavLink>
        <NavLink to="/crud" className={({ isActive }) => isActive ? 'active' : undefined}>
          📝 Redux CRUD
        </NavLink>
        <NavLink to="/zustand" className={({ isActive }) => isActive ? 'active' : undefined}>
          🐻 Zustand
        </NavLink>
        <NavLink to="/zustand-crud" className={({ isActive }) => isActive ? 'active' : undefined}>
          🐻 Zustand CRUD
        </NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/context" element={<ContextDemo />} />
        <Route path="/redux" element={<ReduxDemo />} />
        <Route path="/crud" element={<CrudDemo />} />
        <Route path="/zustand" element={<ZustandDemo />} />
        <Route path="/zustand-crud" element={<ZustandCrudDemo />} />
      </Routes>
    </div>
  )
}

export default App
