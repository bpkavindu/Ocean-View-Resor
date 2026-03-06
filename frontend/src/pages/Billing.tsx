import { useState } from 'react'
import api from '../api/api'
import { useAuth } from '../auth/AuthProvider'
import LoginRequiredModal from '../components/LoginRequiredModal'

const rates: Record<string, number> = { Single: 5000, Double: 8000, Deluxe: 12000 }

function nights(checkIn:string, checkOut:string){
  const a = new Date(checkIn)
  const b = new Date(checkOut)
  const ms = b.getTime() - a.getTime()
  return Math.max(0, Math.ceil(ms / (1000*60*60*24)))
}

export default function Billing(){
  const { token } = useAuth()
  const [resNo,setResNo]=useState('')
  const [data,setData]=useState<any>(null)
  const [error,setError]=useState<string|null>(null)
  const [showLoginModal, setShowLoginModal] = useState(false)

  const fetch = async (e:React.FormEvent)=>{
    e.preventDefault()
    setError(null)
    if(!token){
      setShowLoginModal(true)
      return
    }
    try{
      const resp = await api.get(`/reservations/${encodeURIComponent(resNo)}`)
      setData(resp.data)
    }catch(err:any){
      setData(null)
      setError('Reservation not found')
    }
  }

  const printInvoice = ()=>{
    window.print()
  }

  return (
    <div className="card slide-up mx-auto w-full max-w-3xl">
      <h2 className="page-title mb-2">Billing and Invoice</h2>
      <p className="muted mb-5 text-sm">Load a reservation to calculate total charges based on the room rate and stay duration.</p>
      <form onSubmit={fetch} className="mb-5 flex flex-col gap-2 sm:flex-row">
        <input value={resNo} onChange={e=>setResNo(e.target.value)} placeholder="Reservation Number" className="input flex-1" />
        <button className="btn-primary sm:min-w-24">Load</button>
      </form>
      {error && <div className="status-error">{error}</div>}
      {data && (
        <div>
          <div className="surface mb-4 space-y-1 p-5">
            <div><strong>Guest:</strong> {data.guestName}</div>
            <div><strong>Room:</strong> {data.roomType}</div>
            <div><strong>Check-In:</strong> {data.checkIn}</div>
            <div><strong>Check-Out:</strong> {data.checkOut}</div>
          </div>
          <div className="surface p-5">
            <div><strong>Nights:</strong> {nights(data.checkIn, data.checkOut)}</div>
            <div><strong>Rate:</strong> LKR {rates[data.roomType] || 0} / night</div>
            <div className="mt-2"><strong>Total:</strong> LKR { (nights(data.checkIn,data.checkOut) * (rates[data.roomType]||0)).toLocaleString() }</div>
          </div>
          <div className="mt-4">
            <button onClick={printInvoice} className="btn-primary">Print Invoice</button>
          </div>
        </div>
      )}
      <LoginRequiredModal open={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  )
}
