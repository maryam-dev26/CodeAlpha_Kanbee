import type { ReactNode } from 'react'

interface FieldShellProps {
  id: string
  label: string
  required?: boolean
  showOptional?: boolean
  error?: string
  hint?: ReactNode
  children: ReactNode
}

function FieldShell({
  id,
  label,
  required = false,
  showOptional = false,
  error,
  hint,
  children,
}: FieldShellProps) {
  const errorId = `${id}-error`

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label}
          {required && (
            <span className="ml-0.5 text-red-500" aria-hidden="true">
              *
            </span>
          )}
          {!required && showOptional && (
            <span className="ml-1.5 text-xs font-normal text-slate-400">Optional</span>
          )}
        </label>
        {hint}
      </div>

      {children}

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default FieldShell
