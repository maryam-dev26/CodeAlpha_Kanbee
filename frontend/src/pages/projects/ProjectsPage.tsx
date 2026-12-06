import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ProjectCard from '../../components/projects/ProjectCard'
import { fetchProjects } from '../../services/projects'
import { getRequestErrorInfo } from '../../utils/apiError'
import { isRecord } from '../../utils/isRecord'
import type { Project } from '../../types/project'

function getCreatedProjectName(state: unknown): string | null {
  if (isRecord(state) && typeof state.createdProjectName === 'string') {
    return state.createdProjectName
  }

  return null
}

function EmptyProjects() {
  return (
    <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-7 w-7"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 7.5A1.5 1.5 0 0 1 4.5 6h5l2 2.5h8A1.5 1.5 0 0 1 21 10v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V7.5Z"
          />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 12v5M9.5 14.5h5" />
        </svg>
      </span>
      <h3 className="mt-5 text-base font-semibold text-slate-900">No projects yet</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        Create your first project to start organizing and tracking your work.
      </p>
      <Link
        to="/projects/new"
        className="mt-6 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        Create project
      </Link>
    </div>
  )
}

function ProjectsPage() {
  const location = useLocation()
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [successMessage] = useState(() => {
    const createdProjectName = getCreatedProjectName(location.state)
    return createdProjectName ? `Project “${createdProjectName}” was created successfully.` : ''
  })

  useEffect(() => {
    let isActive = true

    async function loadProjects() {
      setIsLoading(true)
      setLoadError(null)

      try {
        const loadedProjects = await fetchProjects()

        if (isActive) {
          setProjects(loadedProjects)
        }
      } catch (error) {
        if (isActive) {
          setLoadError(getRequestErrorInfo(error).message)
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    loadProjects()

    return () => {
      isActive = false
    }
  }, [reloadToken])

  return (
    <DashboardLayout title="Projects">
      <section className="mx-auto w-full max-w-5xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Projects</h2>
            <p className="mt-2 text-sm text-slate-500">
              Manage and track all your projects in one place.
            </p>
          </div>

          <Link
            to="/projects/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
            </svg>
            New project
          </Link>
        </div>

        {successMessage && (
          <div
            role="status"
            className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
            </svg>
            <p>{successMessage}</p>
          </div>
        )}

        {isLoading ? (
          <div
            role="status"
            className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-16"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              aria-hidden="true"
              className="h-5 w-5 animate-spin text-indigo-600"
            >
              <circle cx="12" cy="12" r="9" className="opacity-25" />
              <path strokeLinecap="round" d="M21 12a9 9 0 0 0-9-9" />
            </svg>
            <span className="text-sm text-slate-500">Loading projects...</span>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
          >
            <p className="text-sm text-red-700">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadToken((previous) => previous + 1)}
              className="mt-4 inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              Try again
            </button>
          </div>
        ) : projects.length === 0 ? (
          <EmptyProjects />
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  )
}

export default ProjectsPage
