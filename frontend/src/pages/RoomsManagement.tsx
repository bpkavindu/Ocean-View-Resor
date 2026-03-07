import { useEffect, useState } from 'react'
import api from '../api/api'
import { useAuth } from '../auth/AuthProvider'
import type { Room } from '../types/models'

type RoomPayload = {
  roomNumber: string
  roomType: string
  pricePerNight: number
}

export default function RoomsManagement() {
  const { isAdmin } = useAuth()
  const [rooms, setRooms] = useState<Room[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [roomNumber, setRoomNumber] = useState('')
  const [roomType, setRoomType] = useState('Single')
  const [pricePerNight, setPricePerNight] = useState('')
  const [loading, setLoading] = useState(false)

  const loadRooms = async () => {
    setLoading(true)
    try {
      const resp = await api.get('/rooms')
      const data = resp.data as Room[]
      setRooms([...data].sort((a, b) => a.roomNumber.localeCompare(b.roomNumber)))
    } catch (err: any) {
      const status = err?.response?.status
      if (status === 401) setMessage('Session expired. Please login again.')
      else if (status === 403) setMessage('Access denied. Admin permission is required.')
      else if (status === 404) setMessage('Rooms API not found. Please restart backend.')
      else setMessage('Failed to load rooms. Check backend is running on port 8082.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadRooms()
  }, [])

  const resetForm = () => {
    setEditingId(null)
    setRoomNumber('')
    setRoomType('Single')
    setPricePerNight('')
  }

  const onEdit = (room: Room) => {
    setEditingId(room._id ?? room.id ?? null)
    setRoomNumber(room.roomNumber)
    setRoomType(room.roomType)
    setPricePerNight(String(room.pricePerNight ?? ''))
    setMessage(null)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    if (!roomNumber.trim()) {
      setMessage('Room number is required')
      return
    }
    const parsedPrice = Number(pricePerNight)
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setMessage('Price per night must be a positive number')
      return
    }

    const payload: RoomPayload = {
      roomNumber: roomNumber.trim(),
      roomType: roomType.trim(),
      pricePerNight: parsedPrice,
    }

    try {
      if (editingId) {
        await api.put(`/rooms/${encodeURIComponent(editingId)}`, payload)
        setMessage('Room updated successfully')
      } else {
        await api.post('/rooms', payload)
        setMessage('Room added successfully')
      }
      resetForm()
      await loadRooms()
    } catch (err: any) {
      setMessage(err?.response?.data?.message || err?.response?.data || 'Operation failed')
    }
  }

  if (!isAdmin) {
    return (
      <div className="card">
        <h2 className="page-title mb-2">Room Management</h2>
        <p className="status-error">Only admins can manage rooms.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <section className="card">
        <h2 className="page-title mb-2">{editingId ? 'Edit Room' : 'Add Room'}</h2>
        <p className="muted mb-5 text-sm">Admins can add new rooms and update existing room details.</p>
        {message && (
          <div className={`mb-4 ${message.toLowerCase().includes('failed') || message.toLowerCase().includes('required') ? 'status-error' : 'status-ok'}`}>
            {message}
          </div>
        )}
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-4 sm:items-end">
          <div>
            <label className="field-label">Room Number</label>
            <input className="input" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} required />
          </div>
          <div>
            <label className="field-label">Room Type</label>
            <select className="input" value={roomType} onChange={(e) => setRoomType(e.target.value)}>
              <option>Single</option>
              <option>Double</option>
              <option>Deluxe</option>
            </select>
          </div>
          <div>
            <label className="field-label">Price Per Night (LKR)</label>
            <input
              className="input"
              type="number"
              min="1"
              value={pricePerNight}
              onChange={(e) => setPricePerNight(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-2">
            <button className="btn-primary">{editingId ? 'Update Room' : 'Add Room'}</button>
            {editingId && (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="surface overflow-x-auto p-0">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h3 className="text-lg font-bold">Room List</h3>
          <button type="button" className="btn-secondary" onClick={() => void loadRooms()} disabled={loading}>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th className="px-4 py-3 font-semibold">Room Number</th>
              <th className="px-4 py-3 font-semibold">Room Type</th>
              <th className="px-4 py-3 font-semibold">Price (LKR)</th>
              <th className="px-4 py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => {
              const roomId = room._id ?? room.id
              return (
                <tr key={roomId ?? room.roomNumber} className="border-t border-slate-100">
                  <td className="px-4 py-3">{room.roomNumber}</td>
                  <td className="px-4 py-3">{room.roomType}</td>
                  <td className="px-4 py-3">{Number(room.pricePerNight || 0).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <button type="button" className="btn-secondary" onClick={() => onEdit(room)}>
                      Edit
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </div>
  )
}
