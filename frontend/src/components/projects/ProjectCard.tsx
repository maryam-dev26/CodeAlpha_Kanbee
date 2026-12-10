import { Link } from 'react-router-dom'
import type { Project } from '../../types/project'

interface ProjectCardProps {
  project: Project
}

function formatCreatedAt(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function ProjectCard({ project }: ProjectCardProps) {
  const createdLabel = formatCreatedAt(project.createdAt)

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-semibold text-slate-900">{project.name}</h3>

      <p
        className={`mt-2 text-sm ${
          project.description ? 'text-slate-500' : 'italic text-slate-400'
        }`}
      >
        {project.description || 'No description provided.'}
      </p>

      {createdLabel && (
        <p className="mt-auto pt-4 text-xs text-slate-400">
          Created <time dateTime={project.createdAt}>{createdLabel}</time>
        </p>
      )}

      <Link
        to={`/projects/${project.id}`}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-700 focus:outline-none focus-visible:underline"
      >
        View tasks
        <span aria-hidden="true">&rarr;</span>
      </Link>
    </article>
  )
}

export default ProjectCard
