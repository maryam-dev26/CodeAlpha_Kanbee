import { useEffect } from 'react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import type { RequestErrorInfo } from '../../utils/apiError'

interface DeleteTaskDialogProps {
  taskTitle: string
  isDeleting: boolean
  error: RequestErrorInfo | null
  onClose: () => void
  onConfirm: () => void
}

function DeleteTaskDialog({
  taskTitle,
  isDeleting,
  error,
  onClose,
  onConfirm,
}: DeleteTaskDialogProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isDeleting) {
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
  }, [isDeleting, onClose])

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget && !isDeleting) {
      onClose()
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
        aria-labelledby="delete-task-heading"
        className="w-full max-w-md rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start gap-4 px-6 py-5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 7V5h6v2" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 7l1 13h10l1-13M10 11v5M14 11v5"
              />
            </svg>
          </span>

          <div className="min-w-0">
            <h2 id="delete-task-heading" className="text-lg font-semibold text-slate-900">
              Delete task
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Are you sure you want to delete <span className="font-medium text-slate-700">{taskTitle}</span>?
              This action cannot be undone.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mx-6 mb-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <p className="font-medium">{error.message}</p>

            {error.details.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {error.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            )}

            {error.isAuthError && (
              <Link
                to="/login"
                className="mt-2 inline-block font-medium underline underline-offset-2 hover:text-red-800"
              >
                Go to sign in
              </Link>
            )}
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 px-6 pb-5 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            autoFocus
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting && (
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
            {isDeleting ? 'Deleting...' : 'Delete task'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteTaskDialog
