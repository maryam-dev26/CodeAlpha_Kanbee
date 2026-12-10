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
}

function TaskCard({ task }: TaskCardProps) {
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
    </article>
  )
}

export default TaskCard
