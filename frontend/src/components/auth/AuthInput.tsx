import type { ChangeEvent } from 'react'
import TextField from '../ui/TextField'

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
  const inputType = isPassword ? (isRevealed ? 'text' : 'password') : type
  const showRevealButton = isPassword && Boolean(onToggleReveal)

  return (
    <TextField
      id={id}
      label={label}
      type={inputType}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={autoComplete}
      error={error}
      trailing={
        showRevealButton && onToggleReveal ? (
          <button
            type="button"
            onClick={onToggleReveal}
            aria-label={isRevealed ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            className="px-3 text-sm font-medium text-slate-500 transition-colors hover:text-slate-700 focus:outline-none focus-visible:text-indigo-600"
          >
            {isRevealed ? 'Hide' : 'Show'}
          </button>
        ) : undefined
      }
    />
  )
}

export default AuthInput
