import type { ReactNode } from 'react'
import PublicLayout from '../public/PublicLayout'

interface AuthLayoutProps {
  children: ReactNode
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
      className="h-3.5 w-3.5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
    </svg>
  )
}

function Benefit({ title, description }: { title: string; description: string }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
        <CheckIcon />
      </span>
      <div>
        <p className="text-sm font-medium text-slate-900">{title}</p>
        <p className="mt-0.5 text-sm text-slate-500">{description}</p>
      </div>
    </li>
  )
}

function FocusTask({ label, done = false }: { label: string; done?: boolean }) {
  return (
    <li className="flex items-center gap-3">
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          done
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-slate-300 bg-white text-transparent'
        }`}
      >
        <CheckIcon />
      </span>
      <span className={`text-sm ${done ? 'text-slate-400 line-through' : 'text-slate-600'}`}>
        {label}
      </span>
    </li>
  )
}

function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <PublicLayout showFooter={false}>
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <aside className="hidden lg:block">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
              Kanbee workspace
            </span>

            <h2 className="mt-6 max-w-md text-4xl font-bold tracking-tight text-slate-900">
              Bring every project into focus.
            </h2>

            <p className="mt-4 max-w-md text-base text-slate-600">
              Organize projects, manage tasks, and keep your work moving forward with Kanbee.
            </p>

            <ul className="mt-8 max-w-md space-y-4">
              <Benefit
                title="One home for every project"
                description="Keep briefs, goals, and updates together."
              />
              <Benefit
                title="Tasks that move with you"
                description="Track work from to-do all the way to done."
              />
              <Benefit
                title="Clarity for your team"
                description="See progress at a glance and plan what comes next."
              />
            </ul>

            <div className="mt-10 max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-900">Today&apos;s focus</p>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600">
                  3 tasks
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                <FocusTask label="Review homepage copy" done />
                <FocusTask label="Update project board" done />
                <FocusTask label="Plan the next sprint" />
              </ul>
            </div>
          </aside>

          <div className="w-full max-w-md justify-self-center lg:max-w-none lg:justify-self-end">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              {children}
            </div>

            <p className="mt-6 text-center text-xs text-slate-400">
              Secure sign-in for your Kanbee workspace.
            </p>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}

export default AuthLayout
