import type { Task, TaskPriority, TaskStatus } from '../../types/task'

const STATUS_META: Record<TaskStatus, { label: string; className: string }> = {
  todo: { label: 'To do', className: 'bg-slate-100 text-slate-700' },
  'in-progress': { label: 'In progress', className: 'bg-amber-100 text-amber-800' },
  done: { label: 'Done', className: 'bg-emerald-100 text-emerald-800' },
}

const PRIORITY_META: Record<TaskPriority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-slate-100 text-slate-600' },
  medium: { label: 'Medium', className: 'bg-amber-50 text-amber-700' },
  high: { label: 'High', className: 'bg-rose-100 text-rose-700' },
}

function formatDate(value: string, timeZone?: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }

  if (timeZone) {
    options.timeZone = timeZone
  }

  return new Intl.DateTimeFormat('en', options).format(date)
}

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const status = STATUS_META[task.status]
  const priority = PRIORITY_META[task.priority]
  const dueLabel = task.dueDate ? formatDate(task.dueDate, 'UTC') : ''
  const createdLabel = formatDate(task.createdAt)

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900">{task.title}</h3>
        <span
          className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      <p
        className={`mt-2 line-clamp-3 text-sm ${
          task.description ? 'text-slate-500' : 'italic text-slate-400'
        }`}
      >
        {task.description || 'No description provided.'}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${priority.className}`}
        >
          Priority: {priority.label}
        </span>

        {dueLabel && (
          <span className="text-xs text-slate-500">
            Due <time dateTime={task.dueDate ?? undefined}>{dueLabel}</time>
          </span>
        )}

        {createdLabel && (
          <span className="ml-auto text-xs text-slate-400">
            Created <time dateTime={task.createdAt}>{createdLabel}</time>
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit ${task.title}`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            className="h-4 w-4"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h4l10-10-4-4L4 16v4Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="m13.5 6.5 4 4" />
          </svg>
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Delete ${task.title}`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            className="h-4 w-4"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7V5h6v2" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 7l1 13h10l1-13M10 11v5M14 11v5"
            />
          </svg>
          Delete
        </button>
      </div>
    </article>
  )
}

export default TaskCard
