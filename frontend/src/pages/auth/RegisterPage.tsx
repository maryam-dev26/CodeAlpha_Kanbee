import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthInput from '../../components/auth/AuthInput'
import AuthLayout from '../../components/auth/AuthLayout'
import { useAuth } from '../../context/AuthContext'
import { getFormErrorMessage } from '../../utils/apiError'
import { isRecord } from '../../utils/isRecord'
import { validateRegister } from '../../utils/validation'
import type { AuthErrors } from '../../utils/validation'

function getRedirectPath(state: unknown): string {
  if (isRecord(state) && typeof state.from === 'string' && state.from) {
    return state.from
  }

  return '/projects'
}

function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { register, status } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState<AuthErrors>({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const redirectPath = getRedirectPath(location.state)

  useEffect(() => {
    if (status === 'authenticated') {
      navigate(redirectPath, { replace: true })
    }
  }, [status, navigate, redirectPath])

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value)
    setErrors((previous) => ({ ...previous, name: undefined }))
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value)
    setErrors((previous) => ({ ...previous, email: undefined }))
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value)
    setErrors((previous) => ({ ...previous, password: undefined, confirmPassword: undefined }))
  }

  function handleConfirmPasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setConfirmPassword(event.target.value)
    setErrors((previous) => ({ ...previous, confirmPassword: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const nextErrors = validateRegister({ name, email, password, confirmPassword })
    setErrors(nextErrors)
    setFormError('')

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    setIsSubmitting(true)

    try {
      await register({ name: name.trim(), email: email.trim(), password })
    } catch (error) {
      setFormError(getFormErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">
          Start organizing your projects and tasks with Kanbee.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <AuthInput
          id="name"
          label="Full name"
          type="text"
          value={name}
          onChange={handleNameChange}
          placeholder="Jane Doe"
          autoComplete="name"
          error={errors.name}
        />

        <AuthInput
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={handleEmailChange}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />

        <AuthInput
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={handlePasswordChange}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password}
          isPassword
          isRevealed={showPassword}
          onToggleReveal={() => setShowPassword((previous) => !previous)}
        />

        <AuthInput
          id="confirmPassword"
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={errors.confirmPassword}
          isPassword
          isRevealed={showConfirmPassword}
          onToggleReveal={() => setShowConfirmPassword((previous) => !previous)}
        />

        {formError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus-visible:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}

export default RegisterPage
