import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <div className="space-y-12 pb-10">
      <section className="hero-gradient float-in overflow-hidden rounded-3xl px-6 py-10 text-white shadow-2xl md:px-10 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="mb-3 inline-flex rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">Staff Operations Platform</p>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              Crafted for seamless guest stays and efficient teams
            </h1>
            <p className="mt-4 max-w-xl text-white/90">
              Handle reservations, billing, and guest support from a single interface designed for calm, fast reception workflows.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/login" className="btn bg-white px-5 text-slate-900 hover:bg-slate-100">Staff Login</Link>
              <Link to="/help" className="btn border border-white/40 bg-white/10 px-5 text-white hover:bg-white/20">View Help</Link>
            </div>
            <div className="mt-7 grid max-w-lg grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div className="glass-panel rounded-xl px-3 py-2">
                <p className="text-white/75">Check-ins</p>
                <p className="mt-1 text-xl font-bold">Fast</p>
              </div>
              <div className="glass-panel rounded-xl px-3 py-2">
                <p className="text-white/75">Night Audit</p>
                <p className="mt-1 text-xl font-bold">Ready</p>
              </div>
              <div className="glass-panel rounded-xl px-3 py-2 col-span-2 sm:col-span-1">
                <p className="text-white/75">Roles</p>
                <p className="mt-1 text-xl font-bold">Secure</p>
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="img-card sm:col-span-2">
              <img src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80" alt="Ocean view resort exterior" />
              <div className="img-card-content">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Ocean View</p>
                <p className="mt-2 text-2xl font-extrabold">Premium Stay Atmosphere</p>
              </div>
            </div>
            <div className="img-card">
              <img src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1000&q=80" alt="Hotel reception desk" />
              <div className="img-card-content">
                <p className="text-sm text-white/80">Reception</p>
                <p className="mt-1 text-lg font-bold">Smooth arrivals</p>
              </div>
            </div>
            <div className="img-card">
              <img src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80" alt="Luxury hotel room interior" />
              <div className="img-card-content">
                <p className="text-sm text-white/80">Rooms</p>
                <p className="mt-1 text-lg font-bold">Comfortful nights</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="slide-up space-y-4">
        <div>
          <p className="section-kicker">Platform Highlights</p>
          <h2 className="mt-1 text-2xl font-extrabold md:text-3xl">Everything your front desk needs</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
        </div>
      </section>
    </div>
  )
}
