import { useState } from 'react'
import api from '../api/api'
import type { ReservationRequest, Reservation } from '../types/models'
import { useAuth } from '../auth/AuthProvider'
import LoginRequiredModal from '../components/LoginRequiredModal'

export default function AddReservation(){
  const { token } = useAuth()
  const [guestName,setGuestName]=useState('')
  const [address,setAddress]=useState('')
  const [contact,setContact]=useState('')
  const [roomType,setRoomType]=useState('Single')
  const [checkIn,setCheckIn]=useState('')
  const [checkOut,setCheckOut]=useState('')
  const [message,setMessage]=useState<string | null>(null)
  const [showLoginModal, setShowLoginModal] = useState(false)

  const validateContact = (s:string)=>/^\+?\d{7,15}$/.test(s)

  const submit = async (e:React.FormEvent)=>{
    e.preventDefault()
    setMessage(null)
    if(!token){
      setShowLoginModal(true)
      return
    }
    if(!validateContact(contact)) return setMessage('Invalid contact number')
    if(!checkIn || !checkOut) return setMessage('Enter check-in and check-out dates')
    if(new Date(checkOut) <= new Date(checkIn)) return setMessage('Check-out must be after check-in')

    const payload: ReservationRequest = { guestName, address, contact, roomType, checkIn, checkOut }

    try{
      const resp = await api.post('/reservations', payload)
      const data = resp.data as Reservation
      setMessage('Reservation created: '+data.reservationNumber)
    }catch(err:any){
      setMessage(err?.response?.data?.message || 'Create failed')
    }
  }

  return (
    <div className="card slide-up mx-auto w-full max-w-2xl">
      <h2 className="page-title mb-2">Add New Reservation</h2>
      <p className="muted mb-5 text-sm">Enter guest details and stay dates to generate a reservation number.</p>
      {message && (
        <div className={`mb-4 ${message.startsWith('Reservation created') ? 'status-ok' : 'status-error'}`}>
          {message}
        </div>
      )}
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="field-label">Guest Name</label>
          <input className="input" value={guestName} onChange={e=>setGuestName(e.target.value)} />
        </div>
        <div>
          <label className="field-label">Address</label>
          <input className="input" value={address} onChange={e=>setAddress(e.target.value)} />
        </div>
        <div>
          <label className="field-label">Contact Number</label>
          <input className="input" value={contact} onChange={e=>setContact(e.target.value)} placeholder="e.g. +9477xxxxxxx" />
        </div>
        <div>
          <label className="field-label">Room Type</label>
          <select className="input" value={roomType} onChange={e=>setRoomType(e.target.value)}>
            <option>Single</option>
            <option>Double</option>
            <option>Deluxe</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label">Check-In</label>
            <input type="date" className="input" value={checkIn} onChange={e=>setCheckIn(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Check-Out</label>
            <input type="date" className="input" value={checkOut} onChange={e=>setCheckOut(e.target.value)} />
          </div>
        </div>
        <button className="btn-primary w-full sm:w-auto">Create Reservation</button>
      </form>
      <LoginRequiredModal open={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}
