import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/api'
import type { RegisterRequest } from '../types/models'

export default function Register(){
  const [username,setUsername]=useState('')
  const [password,setPassword]=useState('')
  const [role,setRole]=useState('ROLE_RECEPTIONIST')
  const [message,setMessage]=useState<string | null>(null)
  const [loading,setLoading]=useState(false)
  const navigate = useNavigate()

  const submit = async (e:React.FormEvent)=>{
    e.preventDefault()
    setMessage(null)
    if(!username || !password) return setMessage('Username and password are required')
    if(password.length < 6) return setMessage('Password must be at least 6 characters')
    setLoading(true)
    try{
      const payload: RegisterRequest = { username, password, roles: [role] }
      await api.post('/auth/register', payload)
      // on success redirect to login
      navigate('/login', { replace: true })
    }catch(err:any){
      const data = err?.response?.data
      // server might return a plain message or JSON
      setMessage(typeof data === 'string' ? data : (data?.message || JSON.stringify(data) || 'Registration failed'))
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="card slide-up mx-auto w-full max-w-md">
      <h2 className="page-title mb-2">Register User</h2>
      <p className="muted mb-5 text-sm">Create a new staff account and assign role permissions.</p>
      {message && <div className="status-error mb-3">{message}</div>}
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="field-label">Username</label>
          <input className="input" value={username} onChange={e=>setUsername(e.target.value)} placeholder="username" />
        </div>
        <div>
          <label className="field-label">Password</label>
          <input type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)} placeholder="minimum 6 characters" />
        </div>
        <div>
          <label className="field-label">Role</label>
          <select className="input" value={role} onChange={e=>setRole(e.target.value)}>
            <option value="ROLE_RECEPTIONIST">Receptionist</option>
            <option value="ROLE_ADMIN">Admin</option>
          </select>
        </div>
        <button disabled={loading} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? 'Creating...' : 'Create User'}
        </button>
      </form>
    </div>
  )
}
