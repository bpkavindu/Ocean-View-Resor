import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="space-y-10 pb-10">
      <section className="hero-gradient slide-up overflow-hidden rounded-3xl px-6 py-12 text-white shadow-2xl md:px-10 md:py-14">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-3 inline-flex rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">Staff Operations Platform</p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              Beautifully simple management for every reservation
            </h1>
            <p className="mt-4 max-w-xl text-white/90">
              Run check-ins, booking validation, and billing from one calm dashboard built for daily hotel workflows.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/login" className="btn bg-white px-5 text-slate-900 hover:bg-slate-100">Staff Login</Link>
              <Link to="/help" className="btn border border-white/40 bg-white/10 px-5 text-white hover:bg-white/20">View Help</Link>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/20 bg-white/12 p-5 backdrop-blur">
              <p className="text-sm text-white/80">Automation</p>
              <p className="mt-1 text-xl font-bold">Conflict-free bookings</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/12 p-5 backdrop-blur">
              <p className="text-sm text-white/80">Finance</p>
              <p className="mt-1 text-xl font-bold">Fast invoice generation</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/12 p-5 backdrop-blur">
              <p className="text-sm text-white/80">Security</p>
              <p className="mt-1 text-xl font-bold">JWT role-based access</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/12 p-5 backdrop-blur">
              <p className="text-sm text-white/80">Experience</p>
              <p className="mt-1 text-xl font-bold">Responsive UI for all screens</p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="slide-up grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <article className="card">
          <h3 className="text-lg font-extrabold">Reservation Management</h3>
          <p className="muted mt-2 text-sm">Create, validate, and retrieve reservations quickly without overlapping dates.</p>
        </article>
        <article className="card">
          <h3 className="text-lg font-extrabold">Billing and Invoices</h3>
          <p className="muted mt-2 text-sm">Calculate nights instantly and print a clear invoice for the guest.</p>
        </article>
        <article className="card sm:col-span-2 lg:col-span-1">
          <h3 className="text-lg font-extrabold">Secure Staff Portal</h3>
          <p className="muted mt-2 text-sm">Role-based access keeps administration features safe and easy to control.</p>
        </article>
      </section>
    </div>
  )
}
