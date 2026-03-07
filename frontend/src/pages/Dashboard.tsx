import { Link } from 'react-router-dom'

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <section className="hero-gradient slide-up overflow-hidden rounded-3xl p-6 text-white shadow-2xl md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/85">Operations Overview</p>
        <h1 className="page-title mt-2 text-white">Dashboard</h1>
        <p className="mt-2 text-sm text-white/85">
          Welcome to the Ocean View Resort staff portal. Use the main menu to manage reservations, generate invoices, and maintain guest records.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="glass-panel rounded-xl p-3">
            <p className="text-xs uppercase tracking-[0.14em] text-white/70">Reservations</p>
            <p className="mt-1 text-2xl font-bold">Live</p>
          </div>
          <div className="glass-panel rounded-xl p-3">
            <p className="text-xs uppercase tracking-[0.14em] text-white/70">Invoices</p>
            <p className="mt-1 text-2xl font-bold">Ready</p>
          </div>
          <div className="glass-panel rounded-xl p-3">
            <p className="text-xs uppercase tracking-[0.14em] text-white/70">Support</p>
            <p className="mt-1 text-2xl font-bold">24/7</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="card">
          <h2 className="text-lg font-bold">Reservations</h2>
          <p className="muted mt-2 text-sm">Create and validate guest bookings without date conflicts.</p>
          <Link to="/add" className="btn-primary mt-4">Create Reservation</Link>
        </article>
        <article className="card">
          <h2 className="text-lg font-bold">Billing</h2>
          <p className="muted mt-2 text-sm">Calculate stay charges and print a clean invoice when needed.</p>
          <Link to="/billing" className="btn-primary mt-4">Open Billing</Link>
        </article>
        <article className="card">
          <h2 className="text-lg font-bold">Support</h2>
          <p className="muted mt-2 text-sm">Access quick help instructions for reception and admin workflows.</p>
          <Link to="/help" className="btn-secondary mt-4">View Help Center</Link>
        </article>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="card overflow-hidden !p-0">
          <div className="relative h-52">
            <img
              src="https://images.unsplash.com/photo-1455587734955-081b22074882?auto=format&fit=crop&w=1200&q=80"
              alt="Poolside at a luxury resort"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-900/15 to-transparent p-5 text-white">
              <p className="text-xs uppercase tracking-[0.16em] text-white/75">Guest Experience</p>
              <p className="mt-2 max-w-sm text-xl font-bold">Keep operations smooth while guests enjoy every moment.</p>
            </div>
          </div>
        </article>
        <article className="card">
          <p className="section-kicker">Workflow Tips</p>
          <h2 className="mt-1 text-xl font-bold">Recommended daily sequence</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="rounded-xl border border-slate-200 bg-white px-3 py-2">1. Confirm today's check-ins and room availability.</li>
            <li className="rounded-xl border border-slate-200 bg-white px-3 py-2">2. Register walk-ins and generate invoices directly from billing.</li>
            <li className="rounded-xl border border-slate-200 bg-white px-3 py-2">3. Close with reservation review and pending payment checks.</li>
          </ul>
        </article>
      </section>
    </div>
  )
}
