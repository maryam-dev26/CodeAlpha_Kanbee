import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthInput from '../../components/auth/AuthInput'
import AuthLayout from '../../components/auth/AuthLayout'
import { validateLogin } from '../../utils/validation'
import type { AuthErrors } from '../../utils/validation'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<AuthErrors>({})
  const [formMessage, setFormMessage] = useState('')

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value)
    setErrors((previous) => ({ ...previous, email: undefined }))
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value)
    setErrors((previous) => ({ ...previous, password: undefined }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateLogin({ email, password })
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setFormMessage('')
      return
    }

    setFormMessage('Validation passed. Authentication will be connected in a later task.')
  }

  return (
    <AuthLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in to continue managing your projects and tasks.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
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
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
          isPassword
          isRevealed={showPassword}
          onToggleReveal={() => setShowPassword((previous) => !previous)}
        />

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 accent-indigo-600 focus:ring-indigo-500"
            />
            Remember me
          </label>

          <a
            href="#forgot-password"
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus-visible:underline"
          >
            Forgot password?
          </a>
        </div>

        {formMessage && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{formMessage}</p>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          Sign in
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-medium text-indigo-600 hover:text-indigo-700 focus:outline-none focus-visible:underline"
        >
          Create one
        </Link>
      </p>
    </AuthLayout>
  )
}

export default LoginPage
