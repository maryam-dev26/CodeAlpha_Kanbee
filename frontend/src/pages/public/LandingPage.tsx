import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import PublicLayout from '../../components/public/PublicLayout'

interface TaskCardProps {
  title: string
  tag: string
  tagClassName: string
  avatar: string
  avatarClassName: string
}

function TaskCard({ title, tag, tagClassName, avatar, avatarClassName }: TaskCardProps) {
  return (
    <div className="min-w-0 rounded-lg bg-white p-2 shadow-sm">
      <span
        className={`inline-block max-w-full truncate rounded px-1.5 py-0.5 text-[9px] font-semibold ${tagClassName}`}
      >
        {tag}
      </span>
      <p className="mt-1.5 truncate text-[11px] font-medium text-slate-700">{title}</p>
      <div className="mt-2 flex items-center justify-between gap-1">
        <span
          aria-hidden="true"
          className={`flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-bold text-white ${avatarClassName}`}
        >
          {avatar}
        </span>
        <span className="text-[9px] text-slate-400">2d</span>
      </div>
    </div>
  )
}

interface BoardColumnProps {
  title: string
  count: number
  children: ReactNode
}

function BoardColumn({ title, count, children }: BoardColumnProps) {
  return (
    <div className="min-w-0 rounded-xl bg-slate-50 p-2">
      <div className="flex items-center justify-between gap-1">
        <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </span>
        <span className="rounded-full bg-slate-200 px-1.5 text-[9px] font-semibold text-slate-600">
          {count}
        </span>
      </div>
      <div className="mt-2 space-y-2">{children}</div>
    </div>
  )
}

function BoardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div
        aria-hidden="true"
        className="absolute -top-6 right-2 hidden h-24 w-24 rounded-full bg-indigo-300/50 blur-2xl sm:block"
      />
      <div
        aria-hidden="true"
        className="absolute -left-4 top-16 hidden h-20 w-20 rounded-2xl bg-amber-200/60 blur-2xl sm:block"
      />

      <div className="relative rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-300/40 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
          </div>
          <span className="truncate text-xs font-medium text-slate-500">My Workspace</span>
          <span className="hidden rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 sm:inline">
            Board
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          <BoardColumn title="To do" count={2}>
            <TaskCard
              title="Landing page"
              tag="Design"
              tagClassName="bg-indigo-50 text-indigo-700"
              avatar="A"
              avatarClassName="bg-amber-400"
            />
            <TaskCard
              title="Onboarding copy"
              tag="Copy"
              tagClassName="bg-slate-100 text-slate-600"
              avatar="M"
              avatarClassName="bg-slate-400"
            />
          </BoardColumn>

          <BoardColumn title="In progress" count={2}>
            <TaskCard
              title="Auth flow"
              tag="Frontend"
              tagClassName="bg-amber-50 text-amber-700"
              avatar="J"
              avatarClassName="bg-indigo-500"
            />
            <TaskCard
              title="Mobile nav"
              tag="Design"
              tagClassName="bg-indigo-50 text-indigo-700"
              avatar="S"
              avatarClassName="bg-emerald-500"
            />
          </BoardColumn>

          <BoardColumn title="Done" count={2}>
            <TaskCard
              title="Project cards"
              tag="QA"
              tagClassName="bg-emerald-50 text-emerald-700"
              avatar="R"
              avatarClassName="bg-emerald-600"
            />
            <TaskCard
              title="Setup guide"
              tag="Launch"
              tagClassName="bg-slate-100 text-slate-600"
              avatar="K"
              avatarClassName="bg-indigo-500"
            />
          </BoardColumn>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg sm:flex">
        <span
          aria-hidden="true"
          className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-3.5 w-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
          </svg>
        </span>
        <div>
          <p className="text-[10px] font-semibold text-slate-700">Task completed</p>
          <p className="text-[9px] text-slate-400">Design review</p>
        </div>
      </div>
    </div>
  )
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
    </svg>
  )
}

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string
  description: string
  icon: ReactNode
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        {icon}
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </article>
  )
}

const heroHighlights = ['Organize projects', 'Track tasks', 'See progress']

function LandingPage() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) {
      return
    }

    const section = document.getElementById(location.hash.slice(1))
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [location.hash])

  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50 via-white to-slate-50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-indigo-200/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl"
        />

        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-24">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" aria-hidden="true" />
              Project &amp; task management
            </span>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Plan better. <span className="text-indigo-600">Work smarter.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base text-slate-600 sm:text-lg lg:mx-0">
              Organize projects, manage tasks, and keep your work moving forward with Kanbee.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:w-auto"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:w-auto"
              >
                Sign in
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500 lg:justify-start">
              {heroHighlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="text-emerald-500">
                    <CheckIcon />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <BoardPreview />
        </div>
      </section>

      <section id="features" className="scroll-mt-20 border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Features</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything you need to keep work moving
            </h2>
            <p className="mt-4 text-base text-slate-600">
              A simple, focused workspace for planning projects, managing tasks, and staying on top
              of what matters.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              title="Organize projects"
              description="Keep every project, goal, and brief together in one shared space."
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5A1.5 1.5 0 0 1 4.5 6h5l2 2.5h8A1.5 1.5 0 0 1 21 10v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V7.5Z" />
                </svg>
              }
            />
            <FeatureCard
              title="Manage tasks"
              description="Break work into clear tasks and move them from to-do to done."
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 6h11M9 12h11M9 18h11" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" />
                </svg>
              }
            />
            <FeatureCard
              title="See progress"
              description="Understand what is moving, what is next, and what is already complete."
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
                </svg>
              }
            />
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-20 border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">About Kanbee</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              A clear view of work, from idea to done.
            </h2>
            <p className="mt-4 text-base text-slate-600">
              Kanbee brings projects, tasks, and progress together in one calm workspace. Instead of
              juggling scattered notes and status updates, your team gets a single place to plan and
              move work forward.
            </p>
            <p className="mt-3 text-base text-slate-600">
              It is built for individuals and teams who want less clutter and more clarity in the way
              they get things done.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h3 className="text-base font-semibold text-slate-900">What you can do with Kanbee</h3>
            <ul className="mt-5 space-y-4">
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <CheckIcon />
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-900">Keep projects in one place</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Store project names, descriptions, and context without losing track of them.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <CheckIcon />
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-900">Turn plans into tasks</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Break bigger goals into smaller pieces your team can pick up and finish.
                  </p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <CheckIcon />
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-900">Stay aligned as you go</p>
                  <p className="mt-1 text-sm text-slate-500">
                    See what is in progress and what is complete, so everyone knows what comes next.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-indigo-600 py-14 sm:py-16">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to move your work forward?
          </h2>
          <p className="mt-3 max-w-xl text-base text-indigo-100">
            Create your Kanbee workspace and bring your projects and tasks into focus.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-indigo-600"
          >
            Get Started
          </Link>
        </div>
      </section>
    </PublicLayout>
  )
}

export default LandingPage
