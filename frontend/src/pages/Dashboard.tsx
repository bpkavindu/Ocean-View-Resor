export default function Dashboard() {
  return (
    <div className="space-y-5">
      <section className="card slide-up">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">Operations Overview</p>
        <h1 className="page-title mt-2">Dashboard</h1>
        <p className="muted mt-2 text-sm">
          Welcome to the Ocean View Resort staff portal. Use the main menu to manage reservations, generate invoices, and maintain guest records.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="card">
          <h2 className="text-lg font-bold">Reservations</h2>
          <p className="muted mt-2 text-sm">Create and validate guest bookings without date conflicts.</p>
        </article>
        <article className="card">
          <h2 className="text-lg font-bold">Billing</h2>
          <p className="muted mt-2 text-sm">Calculate stay charges and print a clean invoice when needed.</p>
        </article>
        <article className="card">
          <h2 className="text-lg font-bold">Support</h2>
          <p className="muted mt-2 text-sm">Access quick help instructions for reception and admin workflows.</p>
        </article>
      </section>
    </div>
  )
}
