import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/api'
import type { RegisterRequest } from '../types/models'

type ExtractedIdData = {
  fullName: string
  idNumber: string
  dateOfBirth: string
  address: string
  rawText: string
}

const initialData: ExtractedIdData = {
  fullName: '',
  idNumber: '',
  dateOfBirth: '',
  address: '',
  rawText: '',
}

function normalizeText(text: string) {
  return text
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

function toIsoDate(input: string) {
  const cleaned = input.replace(/[.]/g, '/').trim()

  const ymd = cleaned.match(/(\d{4})[-/](\d{2})[-/](\d{2})/)
  if (ymd) {
    return `${ymd[1]}-${ymd[2]}-${ymd[3]}`
  }

  const dmy = cleaned.match(/(\d{2})[-/](\d{2})[-/](\d{4})/)
  if (dmy) {
    return `${dmy[3]}-${dmy[2]}-${dmy[1]}`
  }

  return ''
}

function parseIdText(rawText: string): ExtractedIdData {
  const text = normalizeText(rawText)
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)

  const idMatch =
    text.match(/\b\d{12}\b/) ||
    text.match(/\b\d{9}[VvXx]\b/) ||
    text.match(/\b[A-Z]{1,2}\d{6,8}\b/)

  const dobMatch =
    text.match(/\b\d{4}[-/]\d{2}[-/]\d{2}\b/) ||
    text.match(/\b\d{2}[-/]\d{2}[-/]\d{4}\b/)

  let fullName = ''
  let address = ''

  for (const line of lines) {
    if (!fullName && /name|full name|surname/i.test(line)) {
      fullName = line.split(':').slice(1).join(':').trim()
    }
    if (!address && /address|addr/i.test(line)) {
      address = line.split(':').slice(1).join(':').trim()
    }
  }

  if (!fullName) {
    const candidate = lines.find((line) =>
      /^[A-Z][A-Z\s.'-]{5,}$/.test(line) && !/republic|identity|card|number|address/i.test(line),
    )
    fullName = candidate || ''
  }

  if (!address) {
    const idx = lines.findIndex((line) => /address|addr/i.test(line))
    if (idx >= 0 && lines[idx + 1]) address = lines[idx + 1]
  }

  return {
    fullName,
    idNumber: idMatch ? idMatch[0] : '',
    dateOfBirth: dobMatch ? toIsoDate(dobMatch[0]) : '',
    address,
    rawText: text,
  }
}

async function loadTesseractFromCdn() {
  const globalAny = window as any
  if (globalAny.Tesseract?.recognize) return globalAny.Tesseract

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load OCR engine'))
    document.body.appendChild(script)
  })

  if (!globalAny.Tesseract?.recognize) {
    throw new Error('OCR engine unavailable')
  }
  return globalAny.Tesseract
}

async function readIdFromImage(file: File) {
  const tesseract = await loadTesseractFromCdn()
  const result = await tesseract.recognize(file, 'eng')
  return String(result?.data?.text || '')
}

export default function Register() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState('ROLE_RECEPTIONIST')
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [frontImage, setFrontImage] = useState<File | null>(null)
  const [backImage, setBackImage] = useState<File | null>(null)
  const [idData, setIdData] = useState<ExtractedIdData>(initialData)
  const navigate = useNavigate()

  const frontPreview = useMemo(() => (frontImage ? URL.createObjectURL(frontImage) : ''), [frontImage])
  const backPreview = useMemo(() => (backImage ? URL.createObjectURL(backImage) : ''), [backImage])

  const extractIdDetails = async () => {
    if (!frontImage && !backImage) {
      setMessage('ID upload is optional. Add front/back image only if you want auto-fill extraction.')
      return
    }

    setMessage(null)
    setOcrLoading(true)
    try {
      const texts = await Promise.all(
        [frontImage, backImage]
          .filter((file): file is File => Boolean(file))
          .map((file) => readIdFromImage(file)),
      )
      const parsed = parseIdText(texts.join('\n'))
      setIdData(parsed)
      if (!username && parsed.idNumber) setUsername(parsed.idNumber)
      setMessage('ID details extracted. Review and edit if needed.')
    } catch (err: any) {
      setMessage(err?.message || 'Could not extract ID details from images')
    } finally {
      setOcrLoading(false)
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    if (!username || !password) return setMessage('Username and password are required')
    if (password.length < 6) return setMessage('Password must be at least 6 characters')
    setLoading(true)
    try {
      const payload: RegisterRequest = { username, password, roles: [role] }
      await api.post('/auth/register', payload)
      navigate('/login', { replace: true })
    } catch (err: any) {
      const data = err?.response?.data
      setMessage(typeof data === 'string' ? data : (data?.message || JSON.stringify(data) || 'Registration failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card slide-up mx-auto w-full max-w-3xl">
      <h2 className="page-title mb-2">Register User With ID Scan</h2>
      <p className="muted mb-5 text-sm">ID upload is optional. You can create account directly, or upload front/back image for auto-fill.</p>
      {message && (
        <div className={`mb-4 ${message.includes('extracted') ? 'status-ok' : 'status-error'}`}>{message}</div>
      )}

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="surface p-4">
          <label className="field-label">ID Front Image</label>
          <input
            type="file"
            accept="image/*"
            className="input"
            onChange={(e) => setFrontImage(e.target.files?.[0] || null)}
          />
          {frontPreview && <img src={frontPreview} alt="ID front preview" className="mt-3 h-44 w-full rounded-xl object-cover" />}
        </div>
        <div className="surface p-4">
          <label className="field-label">ID Back Image</label>
          <input
            type="file"
            accept="image/*"
            className="input"
            onChange={(e) => setBackImage(e.target.files?.[0] || null)}
          />
          {backPreview && <img src={backPreview} alt="ID back preview" className="mt-3 h-44 w-full rounded-xl object-cover" />}
        </div>
      </div>

      <button
        type="button"
        onClick={extractIdDetails}
        disabled={ocrLoading}
        className="btn-secondary mb-6 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {ocrLoading ? 'Extracting ID details...' : 'Extract Details From Images'}
      </button>

      <form onSubmit={submit} className="grid gap-3">
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="field-label">Full Name (from ID)</label>
            <input
              className="input"
              value={idData.fullName}
              onChange={(e) => setIdData((prev) => ({ ...prev, fullName: e.target.value }))}
              placeholder="Auto-filled after extraction"
            />
          </div>
          <div>
            <label className="field-label">ID Number</label>
            <input
              className="input"
              value={idData.idNumber}
              onChange={(e) => {
                const value = e.target.value
                setIdData((prev) => ({ ...prev, idNumber: value }))
                if (!username) setUsername(value)
              }}
              placeholder="Auto-filled after extraction"
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="field-label">Date of Birth</label>
            <input
              type="date"
              className="input"
              value={idData.dateOfBirth}
              onChange={(e) => setIdData((prev) => ({ ...prev, dateOfBirth: e.target.value }))}
            />
          </div>
          <div>
            <label className="field-label">Role</label>
            <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="ROLE_RECEPTIONIST">Receptionist</option>
              <option value="ROLE_ADMIN">Admin</option>
            </select>
          </div>
        </div>

        <div>
          <label className="field-label">Address</label>
          <textarea
            className="input min-h-24"
            value={idData.address}
            onChange={(e) => setIdData((prev) => ({ ...prev, address: e.target.value }))}
            placeholder="Auto-filled after extraction"
          />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="field-label">Username</label>
            <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Usually ID number" />
          </div>
          <div>
            <label className="field-label">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="input pr-20"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
        </div>

        <button disabled={loading} className="btn-primary mt-1 w-full disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? 'Creating...' : 'Create User'}
        </button>
      </form>
    </div>
  )
}
