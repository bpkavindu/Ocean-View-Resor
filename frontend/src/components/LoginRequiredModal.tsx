import { Link } from 'react-router-dom'

type LoginRequiredModalProps = {
  open: boolean
  onClose: () => void
}

export default function LoginRequiredModal({ open, onClose }: LoginRequiredModalProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
      <div className="card w-full max-w-md">
        <h3 className="text-xl font-extrabold">Login Required</h3>
        <p className="muted mt-2 text-sm">
          You can fill this form without login, but submitting requires a logged-in account.
        </p>
        <div className="mt-5 flex gap-2">
          <Link to="/login" className="btn-primary" onClick={onClose}>
            Go to Login
          </Link>
          <button className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
