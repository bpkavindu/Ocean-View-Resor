import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Landing from './pages/Landing'
import Register from './pages/Register'
import AddReservation from './pages/AddReservation'
import ReservationDetails from './pages/ReservationDetails'
import Billing from './pages/Billing'
import Help from './pages/Help'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/ProtectedRoute'
import SavedReservations from './pages/SavedReservations'
import RoomsManagement from './pages/RoomsManagement'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="container mt-6 md:mt-8">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/add" element={<AddReservation />} />
              <Route path="/rooms" element={<ProtectedRoute requireAdmin><RoomsManagement /></ProtectedRoute>} />
              <Route path="/reservations" element={<ProtectedRoute><SavedReservations /></ProtectedRoute>} />
              <Route path="/reservation/:id" element={<ReservationDetails />} />
              <Route path="/billing" element={<Billing />} />
              <Route path="/help" element={<Help />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
