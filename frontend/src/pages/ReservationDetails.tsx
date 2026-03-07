import { useState } from 'react'
import api from '../api/api'
import type { Reservation } from '../types/models'
import { useAuth } from '../auth/AuthProvider'
import LoginRequiredModal from '../components/LoginRequiredModal'

export default function ReservationDetails(){
  const { token } = useAuth()
  const [resNo,setResNo]=useState('')
  const [reservation,setReservation]=useState<Reservation | null>(null)
  const [error,setError]=useState<string | null>(null)
  const [showLoginModal, setShowLoginModal] = useState(false)

  const search = async (e:React.FormEvent)=>{
    e.preventDefault()
    setError(null)
    if(!token){
      setShowLoginModal(true)
      return
    }
    try{
      const resp = await api.get(`/reservations/${encodeURIComponent(resNo)}`)
      setReservation(resp.data as Reservation)
    }catch(err:any){
      setReservation(null)
      setError(err?.response?.data?.message || 'Not found')
    }
  }

  return (
    <div className="card slide-up mx-auto w-full max-w-3xl">
      <h2 className="page-title mb-2">Reservation Details</h2>
      <p className="muted mb-5 text-sm">Search with the reservation number to view guest and booking information.</p>
      <form onSubmit={search} className="mb-5 flex flex-col gap-2 sm:flex-row">
        <input value={resNo} onChange={e=>setResNo(e.target.value)} placeholder="Reservation Number" className="input flex-1" />
        <button className="btn-primary sm:min-w-28">Search</button>
      </form>
      {error && <div className="status-error">{error}</div>}
      {reservation && (
        <div className="surface mt-4 space-y-3 p-5">
          <div><strong>Reservation No:</strong> {reservation.reservationNumber}</div>
          <div><strong>Guest:</strong> {reservation.guestName}</div>
          <div><strong>Address:</strong> {reservation.address || '-'}</div>
          <div><strong>Contact:</strong> {reservation.contact}</div>
          <div><strong>Room Type:</strong> {reservation.roomType}</div>
          <div><strong>Room Price:</strong> LKR {(reservation.roomPrice || 0).toLocaleString()}</div>
          <div><strong>Check-In:</strong> {reservation.checkIn}</div>
          <div><strong>Check-Out:</strong> {reservation.checkOut}</div>
        </div>
      )}
      <LoginRequiredModal open={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}
