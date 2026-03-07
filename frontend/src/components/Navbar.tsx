import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'

const navBase = 'rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900'
const navActive = 'bg-slate-100 text-slate-900'

export default function Navbar() {
  const { token, isAdmin, logout } = useAuth()

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="container flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 font-extrabold text-white shadow-sm">OV</span>
            <span className="text-base font-extrabold tracking-tight text-slate-900 md:text-lg">Ocean View Resort</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/dashboard" className={({ isActive }) => `${navBase} ${isActive ? navActive : ''}`}>Dashboard</NavLink>
            <NavLink to="/add" className={({ isActive }) => `${navBase} ${isActive ? navActive : ''}`}>Add Reservation</NavLink>
            <NavLink to="/reservations" className={({ isActive }) => `${navBase} ${isActive ? navActive : ''}`}>Saved Reservations</NavLink>
            {isAdmin && <NavLink to="/rooms" className={({ isActive }) => `${navBase} ${isActive ? navActive : ''}`}>Rooms</NavLink>}
            <NavLink to="/billing" className={({ isActive }) => `${navBase} ${isActive ? navActive : ''}`}>Billing</NavLink>
            <NavLink to="/help" className={({ isActive }) => `${navBase} ${isActive ? navActive : ''}`}>Help</NavLink>
            <NavLink to="/register" className={({ isActive }) => `${navBase} ${isActive ? navActive : ''}`}>Register User</NavLink>
          </nav>
        </div>
        <div>
          {token ? (
            <button onClick={logout} className="btn-secondary">Logout</button>
          ) : (
            <Link to="/login" className="btn-primary">Login</Link>
          )}
        </div>
      </div>
    </header>
  )
}
