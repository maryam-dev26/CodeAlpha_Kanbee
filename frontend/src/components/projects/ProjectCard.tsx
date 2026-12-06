export type ProjectStatus = 'In Progress' | 'Completed' | 'On Hold'

export interface Project {
  id: string
  name: string
  description: string
  status: ProjectStatus
}

const statusStyles: Record<ProjectStatus, string> = {
  'In Progress': 'bg-amber-50 text-amber-700',
  Completed: 'bg-emerald-50 text-emerald-700',
  'On Hold': 'bg-slate-100 text-slate-600',
}

interface ProjectCardProps {
  project: Project
}

function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900">{project.name}</h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[project.status]}`}
        >
          {project.status}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-500">{project.description}</p>
    </article>
  )
}

export default ProjectCard
