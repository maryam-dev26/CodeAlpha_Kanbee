import type { ChangeEvent, ReactNode, Ref } from 'react'
import FieldShell from './FieldShell'
import { controlClassName } from './fieldStyles'

interface SelectOption {
  value: string
  label: string
}

interface SelectFieldProps {
  id: string
  label: string
  value: string
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void
  options: SelectOption[]
  error?: string
  required?: boolean
  showOptional?: boolean
  hint?: ReactNode
  selectRef?: Ref<HTMLSelectElement>
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  error,
  required = false,
  showOptional = false,
  hint,
  selectRef,
}: SelectFieldProps) {
  const errorId = `${id}-error`

  return (
    <FieldShell
      id={id}
      label={label}
      required={required}
      showOptional={showOptional}
      error={error}
      hint={hint}
    >
      <select
        ref={selectRef}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={required}
        aria-required={required || undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={controlClassName(Boolean(error))}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}

export default SelectField
