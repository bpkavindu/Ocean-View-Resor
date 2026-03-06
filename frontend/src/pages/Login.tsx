import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const { login } = useAuth()
  const nav = useNavigate()

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login(username, password)
      nav('/dashboard')
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="card slide-up mx-auto w-full max-w-md">
      <h2 className="page-title mb-2">Staff Login</h2>
      <p className="muted mb-5 text-sm">Sign in to manage reservations and billing.</p>
      {error && <div className="status-error mb-3">{error}</div>}
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="field-label">Username</label>
          <input value={username} onChange={e => setUsername(e.target.value)} className="input" />
        </div>
        <div>
          <label className="field-label">Password</label>
          <input value={password} onChange={e => setPassword(e.target.value)} type="password" className="input" />
        </div>
        <button className="btn-primary w-full">Login</button>
      </form>
    </div>
  )
}
