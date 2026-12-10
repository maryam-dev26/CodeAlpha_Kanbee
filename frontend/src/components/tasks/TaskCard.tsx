import type { ChangeEvent } from 'react'
import { TASK_STATUSES } from '../../types/task'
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
  isStatusUpdating?: boolean
  statusError?: string | null
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onStatusChange: (task: Task, status: TaskStatus) => void
}

function TaskCard({
  task,
  isStatusUpdating = false,
  statusError = null,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskCardProps) {
  const status = STATUS_META[task.status]
  const priority = PRIORITY_META[task.priority]
  const dueLabel = task.dueDate ? formatDate(task.dueDate, 'UTC') : ''
  const createdLabel = formatDate(task.createdAt)

  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextStatus = event.target.value as TaskStatus

    if (nextStatus !== task.status) {
      onStatusChange(task, nextStatus)
    }
  }

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900">{task.title}</h3>
        <div className="relative shrink-0">
          <select
            value={task.status}
            onChange={handleStatusChange}
            disabled={isStatusUpdating}
            aria-label={`Status for ${task.title}`}
            className={`cursor-pointer appearance-none rounded-full py-1 pl-2.5 pr-7 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${status.className}`}
          >
            {TASK_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_META[value].label}
              </option>
            ))}
          </select>

          {isStatusUpdating ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 animate-spin"
            >
              <circle cx="12" cy="12" r="9" className="opacity-25" />
              <path strokeLinecap="round" d="M21 12a9 9 0 0 0-9-9" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
            </svg>
          )}
        </div>
      </div>

      {statusError && (
        <p role="alert" className="mt-2 text-xs text-rose-600">
          {statusError}
        </p>
      )}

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
