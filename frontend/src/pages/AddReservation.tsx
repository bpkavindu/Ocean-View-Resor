import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/api'
import type { ReservationRequest, Reservation, Room } from '../types/models'
import { useAuth } from '../auth/AuthProvider'
import LoginRequiredModal from '../components/LoginRequiredModal'

export default function AddReservation(){
  const navigate = useNavigate()
  const { token } = useAuth()
  const [guestName,setGuestName]=useState('')
  const [address,setAddress]=useState('')
  const [contact,setContact]=useState('')
  const [roomType,setRoomType]=useState('Single')
  const [roomId, setRoomId] = useState('')
  const [rooms, setRooms] = useState<Room[]>([])
  const [checkIn,setCheckIn]=useState('')
  const [checkOut,setCheckOut]=useState('')
  const [message,setMessage]=useState<string | null>(null)
  const [showLoginModal, setShowLoginModal] = useState(false)

  const validateContact = (s:string)=>/^\+?\d{7,15}$/.test(s)
  const filteredRooms = useMemo(
    () => rooms.filter((r) => r.roomType === roomType),
    [rooms, roomType]
  )

  useEffect(() => {
    const loadRooms = async () => {
      if (!token) return
      try {
        const resp = await api.get('/rooms')
        setRooms(resp.data as Room[])
      } catch {
        setMessage('Failed to load room list')
      }
    }
    void loadRooms()
  }, [token])

  useEffect(() => {
    const hasSelected = filteredRooms.some((r) => (r._id ?? r.id) === roomId)
    if (!hasSelected) {
      setRoomId(filteredRooms.length > 0 ? (filteredRooms[0]._id ?? filteredRooms[0].id ?? '') : '')
    }
  }, [filteredRooms, roomId])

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
    if(!roomId) return setMessage('Select a room')

    if(!guestName.trim()) return setMessage('Guest name is required')
    if(!address.trim()) return setMessage('Address is required')

    const payload: ReservationRequest = {
      guestName: guestName.trim(),
      address: address.trim(),
      contact: contact.trim(),
      roomType: roomType.trim(),
      roomId,
      checkIn,
      checkOut
    }

    try{
      const resp = await api.post('/reservations', payload)
      const data = resp.data as Reservation
      setMessage('Reservation created: '+data.reservationNumber)
      navigate('/reservations', { replace: true })
    }catch(err:any){
      setMessage(err?.response?.data?.message || err?.response?.data || 'Create failed')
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
          <input className="input" value={guestName} onChange={e=>setGuestName(e.target.value)} required />
        </div>
        <div>
          <label className="field-label">Address</label>
          <input className="input" value={address} onChange={e=>setAddress(e.target.value)} required />
        </div>
        <div>
          <label className="field-label">Contact Number</label>
          <input className="input" value={contact} onChange={e=>setContact(e.target.value)} placeholder="e.g. +9477xxxxxxx" required />
        </div>
        <div>
          <label className="field-label">Room Type</label>
          <select className="input" value={roomType} onChange={e=>setRoomType(e.target.value)}>
            <option>Single</option>
            <option>Double</option>
            <option>Deluxe</option>
          </select>
        </div>
        <div>
          <label className="field-label">Room</label>
          <select className="input" value={roomId} onChange={e=>setRoomId(e.target.value)} required>
            {filteredRooms.length === 0 ? (
              <option value="">No rooms available for selected type</option>
            ) : (
              filteredRooms.map((room) => {
                const id = room._id ?? room.id ?? ''
                return (
                  <option key={id || room.roomNumber} value={id}>
                    {room.roomNumber} - LKR {Number(room.pricePerNight || 0).toLocaleString()}
                  </option>
                )
              })
            )}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label">Check-In</label>
            <input type="date" className="input" value={checkIn} onChange={e=>setCheckIn(e.target.value)} required />
          </div>
          <div>
            <label className="field-label">Check-Out</label>
            <input type="date" className="input" value={checkOut} onChange={e=>setCheckOut(e.target.value)} required />
          </div>
        </div>
        <button className="btn-primary w-full sm:w-auto">Create Reservation</button>
      </form>
      <LoginRequiredModal open={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}
