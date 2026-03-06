import { Link } from 'react-router-dom'

export default function NotFound(){
  return (
    <div className="card slide-up mx-auto max-w-xl text-center">
      <h2 className="page-title">Page Not Found</h2>
      <p className="muted mt-2 text-sm">The page you requested does not exist or has been moved.</p>
      <p className="mt-5">
        <Link to="/dashboard" className="btn-primary">Go to Dashboard</Link>
      </p>
    </div>
  )
}
