import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import TextAreaField from '../ui/TextAreaField'
import TextField from '../ui/TextField'
import SelectField from '../ui/SelectField'
import { createTask, updateTask } from '../../services/tasks'
import { getRequestErrorInfo } from '../../utils/apiError'
import type { RequestErrorInfo } from '../../utils/apiError'
import {
  TASK_DESCRIPTION_MAX_LENGTH,
  TASK_TITLE_MAX_LENGTH,
  normalizeTaskValues,
  validateTask,
} from '../../utils/validation'
import type { TaskErrors } from '../../utils/validation'
import type { Task, TaskPriority, TaskStatus } from '../../types/task'

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
]

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

export type TaskFormMode = 'create' | 'edit'

function toDateInputValue(value: string | null): string {
  if (!value) {
    return ''
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 10)
  }

  return date.toISOString().slice(0, 10)
}

interface TaskFormModalProps {
  projectId: string
  task?: Task
  onClose: () => void
  onSaved: (task: Task, mode: TaskFormMode) => void
}

function TaskFormModal({ projectId, task, onClose, onSaved }: TaskFormModalProps) {
  const isEditing = Boolean(task)
  const titleInputRef = useRef<HTMLInputElement>(null)
  const descriptionInputRef = useRef<HTMLTextAreaElement>(null)
  const dueDateInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? 'todo')
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(toDateInputValue(task?.dueDate ?? null))
  const [errors, setErrors] = useState<TaskErrors>({})
  const [requestError, setRequestError] = useState<RequestErrorInfo | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isSubmitting, onClose])

  function handleTitleChange(event: ChangeEvent<HTMLInputElement>) {
    setTitle(event.target.value)
    setErrors((previous) => ({ ...previous, title: undefined }))
    setRequestError(null)
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDescription(event.target.value)
    setErrors((previous) => ({ ...previous, description: undefined }))
    setRequestError(null)
  }

  function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    setStatus(event.target.value as TaskStatus)
    setRequestError(null)
  }

  function handlePriorityChange(event: ChangeEvent<HTMLSelectElement>) {
    setPriority(event.target.value as TaskPriority)
    setRequestError(null)
  }

  function handleDueDateChange(event: ChangeEvent<HTMLInputElement>) {
    setDueDate(event.target.value)
    setErrors((previous) => ({ ...previous, dueDate: undefined }))
    setRequestError(null)
  }

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && !isSubmitting) {
      onClose()
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const values = { title, description, status, priority, dueDate }
    const nextErrors = validateTask(values)
    setErrors(nextErrors)
    setRequestError(null)

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.title) {
        titleInputRef.current?.focus()
      } else if (nextErrors.description) {
        descriptionInputRef.current?.focus()
      } else if (nextErrors.dueDate) {
        dueDateInputRef.current?.focus()
      }
      return
    }

    setIsSubmitting(true)

    try {
      const normalized = normalizeTaskValues(values)
      const input = {
        title: normalized.title,
        description: normalized.description,
        status: normalized.status,
        priority: normalized.priority,
        dueDate: normalized.dueDate || null,
      }
      const savedTask = task
        ? await updateTask(task.id, input)
        : await createTask(projectId, input)

      onSaved(savedTask, task ? 'edit' : 'create')
      onClose()
    } catch (error) {
      setRequestError(getRequestErrorInfo(error))
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="presentation"
      onMouseDown={handleBackdropMouseDown}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-heading"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <h2 id="task-form-heading" className="text-lg font-semibold text-slate-900">
              {isEditing ? 'Edit task' : 'Create task'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? 'Update this task and save your changes.'
                : 'Add a task to this project and track its progress.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close task dialog"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-6 py-5">
          <div className="space-y-5">
            <TextField
              id="task-title"
              label="Title"
              value={title}
              onChange={handleTitleChange}
              placeholder="e.g. Draft the launch checklist"
              autoComplete="off"
              maxLength={TASK_TITLE_MAX_LENGTH}
              required
              autoFocus
              inputRef={titleInputRef}
              error={errors.title}
              hint={
                <span className="text-xs tabular-nums text-slate-400">
                  {title.length}/{TASK_TITLE_MAX_LENGTH}
                </span>
              }
            />

            <TextAreaField
              id="task-description"
              label="Description"
              value={description}
              onChange={handleDescriptionChange}
              placeholder="Add context, acceptance criteria, or notes."
              maxLength={TASK_DESCRIPTION_MAX_LENGTH}
              rows={3}
              showOptional
              textareaRef={descriptionInputRef}
              error={errors.description}
              hint={
                <span className="text-xs tabular-nums text-slate-400">
                  {description.length}/{TASK_DESCRIPTION_MAX_LENGTH}
                </span>
              }
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <SelectField
                id="task-status"
                label="Status"
                value={status}
                onChange={handleStatusChange}
                options={STATUS_OPTIONS}
              />

              <SelectField
                id="task-priority"
                label="Priority"
                value={priority}
                onChange={handlePriorityChange}
                options={PRIORITY_OPTIONS}
              />
            </div>

            <TextField
              id="task-due-date"
              type="date"
              label="Due date"
              value={dueDate}
              onChange={handleDueDateChange}
              showOptional
              inputRef={dueDateInputRef}
              error={errors.dueDate}
            />
          </div>

          {requestError && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <p className="font-medium">{requestError.message}</p>

              {requestError.details.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {requestError.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}

              {requestError.isAuthError && (
                <Link
                  to="/login"
                  className="mt-2 inline-block font-medium underline underline-offset-2 hover:text-red-800"
                >
                  Go to sign in
                </Link>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  aria-hidden="true"
                  className="h-4 w-4 animate-spin"
                >
                  <circle cx="12" cy="12" r="9" className="opacity-25" />
                  <path strokeLinecap="round" d="M21 12a9 9 0 0 0-9-9" />
                </svg>
              )}
              {isSubmitting
                ? isEditing
                  ? 'Saving changes...'
                  : 'Creating task...'
                : isEditing
                  ? 'Save changes'
                  : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TaskFormModal
