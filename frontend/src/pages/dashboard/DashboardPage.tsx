import DashboardLayout from '../../components/dashboard/DashboardLayout'

interface SummaryCard {
  label: string
  value: string
  description: string
  accent: string
}

const summaryCards: SummaryCard[] = [
  {
    label: 'Total Projects',
    value: '—',
    description: 'Placeholder — no project data yet',
    accent: 'bg-indigo-50 text-indigo-600',
  },
  {
    label: 'Active Tasks',
    value: '—',
    description: 'Placeholder — no task data yet',
    accent: 'bg-amber-50 text-amber-600',
  },
  {
    label: 'Completed Tasks',
    value: '—',
    description: 'Placeholder — no task data yet',
    accent: 'bg-emerald-50 text-emerald-600',
  },
]

function DashboardPage() {
  return (
    <DashboardLayout>
      <section className="mx-auto w-full max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back to Kanbee
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">
            This is your dashboard overview. Projects and task insights will appear here once they
            are connected.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaryCards.map((card) => (
            <article
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">{card.label}</p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${card.accent}`}>
                  Placeholder
                </span>
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.description}</p>
            </article>
          ))}
        </div>
      </section>
    </DashboardLayout>
  )
}

export default DashboardPage
