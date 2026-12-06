import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import TextAreaField from '../../components/ui/TextAreaField'
import TextField from '../../components/ui/TextField'
import { createProject } from '../../services/projects'
import { getRequestErrorInfo } from '../../utils/apiError'
import type { RequestErrorInfo } from '../../utils/apiError'
import {
  PROJECT_DESCRIPTION_MAX_LENGTH,
  PROJECT_NAME_MAX_LENGTH,
  normalizeProjectValues,
  validateProject,
} from '../../utils/validation'
import type { ProjectErrors } from '../../utils/validation'

function CreateProjectPage() {
  const navigate = useNavigate()
  const nameInputRef = useRef<HTMLInputElement>(null)
  const descriptionInputRef = useRef<HTMLTextAreaElement>(null)
  const isMountedRef = useRef(true)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState<ProjectErrors>({})
  const [requestError, setRequestError] = useState<RequestErrorInfo | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value)
    setErrors((previous) => ({ ...previous, name: undefined }))
    setRequestError(null)
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setDescription(event.target.value)
    setErrors((previous) => ({ ...previous, description: undefined }))
    setRequestError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const values = { name, description }
    const nextErrors = validateProject(values)
    setErrors(nextErrors)
    setRequestError(null)

    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name) {
        nameInputRef.current?.focus()
      } else {
        descriptionInputRef.current?.focus()
      }
      return
    }

    setIsSubmitting(true)

    try {
      const project = await createProject(normalizeProjectValues(values))

      if (!isMountedRef.current) {
        return
      }

      navigate('/projects', {
        replace: true,
        state: { createdProjectName: project.name },
      })
    } catch (error) {
      if (isMountedRef.current) {
        setRequestError(getRequestErrorInfo(error))
      }
    } finally {
      if (isMountedRef.current) {
        setIsSubmitting(false)
      }
    }
  }

  return (
    <DashboardLayout title="New project">
      <section className="mx-auto w-full max-w-3xl">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 focus:outline-none focus-visible:underline"
        >
          <span aria-hidden="true">&larr;</span>
          Back to projects
        </Link>

        <div className="mt-4 mb-6">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Create a new project
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Give your project a clear name and an optional description so your team knows what it
            covers.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="space-y-6">
            <TextField
              id="name"
              label="Project name"
              value={name}
              onChange={handleNameChange}
              placeholder="e.g. Website redesign"
              autoComplete="off"
              maxLength={PROJECT_NAME_MAX_LENGTH}
              required
              inputRef={nameInputRef}
              error={errors.name}
              hint={
                <span className="text-xs tabular-nums text-slate-400">
                  {name.length}/{PROJECT_NAME_MAX_LENGTH}
                </span>
              }
            />

            <TextAreaField
              id="description"
              label="Description"
              value={description}
              onChange={handleDescriptionChange}
              placeholder="What is this project about? Add goals, scope, or context."
              maxLength={PROJECT_DESCRIPTION_MAX_LENGTH}
              showOptional
              textareaRef={descriptionInputRef}
              error={errors.description}
              hint={
                <span className="text-xs tabular-nums text-slate-400">
                  {description.length}/{PROJECT_DESCRIPTION_MAX_LENGTH}
                </span>
              }
            />
          </div>

          {requestError && (
            <div
              role="alert"
              className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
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

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Link
              to="/projects"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              Cancel
            </Link>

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
              {isSubmitting ? 'Creating project...' : 'Create project'}
            </button>
          </div>
        </form>
      </section>
    </DashboardLayout>
  )
}

export default CreateProjectPage
