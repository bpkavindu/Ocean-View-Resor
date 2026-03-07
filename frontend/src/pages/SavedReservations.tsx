import { useEffect, useState } from 'react'
import api from '../api/api'
import type { Reservation } from '../types/models'

export default function SavedReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadReservations = async () => {
    setLoading(true)
    setError(null)
    try {
      const resp = await api.get('/reservations')
      const data = resp.data as Reservation[]
      setReservations(
        [...data].sort((a, b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime())
      )
    } catch {
      setError('Failed to load saved reservations')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadReservations()
  }, [])

  return (
    <div className="space-y-4">
      <section className="card slide-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-kicker">Reservations Segment</p>
            <h1 className="page-title mt-1">Saved Reservations</h1>
            <p className="muted mt-2 text-sm">All saved booking records are listed below.</p>
          </div>
          <button type="button" className="btn-secondary" onClick={() => void loadReservations()} disabled={loading}>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </section>

      {error && <div className="status-error">{error}</div>}

      {!loading && reservations.length === 0 && (
        <div className="card">
          <p className="muted text-sm">No saved reservations yet.</p>
        </div>
      )}

      {reservations.length > 0 && (
        <section className="surface overflow-x-auto p-0">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3 font-semibold">Reservation No</th>
                <th className="px-4 py-3 font-semibold">Guest</th>
                <th className="px-4 py-3 font-semibold">Address</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Room</th>
                <th className="px-4 py-3 font-semibold">Room No</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Check-In</th>
                <th className="px-4 py-3 font-semibold">Check-Out</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r.reservationNumber} className="border-t border-slate-100">
                  <td className="px-4 py-3">{r.reservationNumber}</td>
                  <td className="px-4 py-3">{r.guestName}</td>
                  <td className="px-4 py-3">{r.address}</td>
                  <td className="px-4 py-3">{r.contact}</td>
                  <td className="px-4 py-3">{r.roomType}</td>
                  <td className="px-4 py-3">{r.roomNumber || '-'}</td>
                  <td className="px-4 py-3">LKR {(r.roomPrice || 0).toLocaleString()}</td>
                  <td className="px-4 py-3">{r.checkIn}</td>
                  <td className="px-4 py-3">{r.checkOut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  )
}
