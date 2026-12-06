import DashboardLayout from '../../components/dashboard/DashboardLayout'
import ProjectCard from '../../components/projects/ProjectCard'
import type { Project } from '../../components/projects/ProjectCard'

const projects: Project[] = []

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
        Projects you add will appear here. Once project creation is available, you can organize and
        track your work from this page.
      </p>
    </div>
  )
}

function ProjectsPage() {
  return (
    <DashboardLayout title="Projects">
      <section className="mx-auto w-full max-w-5xl">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Projects</h2>
          <p className="mt-2 text-sm text-slate-500">
            Manage and track all your projects in one place.
          </p>
        </div>

        {projects.length === 0 ? (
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
