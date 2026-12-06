import type { ChangeEvent } from 'react'

interface AuthInputProps {
  id: string
  label: string
  type: 'text' | 'email' | 'password'
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  placeholder?: string
  autoComplete?: string
  error?: string
  isPassword?: boolean
  isRevealed?: boolean
  onToggleReveal?: () => void
}

function AuthInput({
  id,
  label,
  type,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  isPassword = false,
  isRevealed = false,
  onToggleReveal,
}: AuthInputProps) {
  const errorId = `${id}-error`
  const inputType = isPassword ? (isRevealed ? 'text' : 'password') : type

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          name={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
            isPassword ? 'pr-11' : ''
          } ${
            error
              ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
              : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
          }`}
        />

        {isPassword && onToggleReveal && (
          <button
            type="button"
            onClick={onToggleReveal}
            aria-label={isRevealed ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-sm font-medium text-slate-500 transition-colors hover:text-slate-700 focus:outline-none focus-visible:text-indigo-600"
          >
            {isRevealed ? 'Hide' : 'Show'}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default AuthInput
