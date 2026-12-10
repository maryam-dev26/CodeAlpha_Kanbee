import type { TaskPriority, TaskStatus } from '../types/task'

export type AuthField = 'name' | 'email' | 'password' | 'confirmPassword'

export type AuthErrors = Partial<Record<AuthField, string>>

export interface LoginValues {
  email: string
  password: string
}

export interface RegisterValues {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export type ProjectField = 'name' | 'description'

export type ProjectErrors = Partial<Record<ProjectField, string>>

export interface ProjectValues {
  name: string
  description: string
}

export const PROJECT_NAME_MIN_LENGTH = 2
export const PROJECT_NAME_MAX_LENGTH = 100
export const PROJECT_DESCRIPTION_MAX_LENGTH = 1000

export type TaskField = 'title' | 'description' | 'dueDate'

export type TaskErrors = Partial<Record<TaskField, string>>

export interface TaskValues {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string
}

export const TASK_TITLE_MIN_LENGTH = 2
export const TASK_TITLE_MAX_LENGTH = 150
export const TASK_DESCRIPTION_MAX_LENGTH = 1000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email: string): string | undefined {
  const trimmedEmail = email.trim()

  if (!trimmedEmail) {
    return 'Email is required.'
  }

  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return 'Enter a valid email address.'
  }

  return undefined
}

export function validatePassword(password: string): string | undefined {
  if (!password) {
    return 'Password is required.'
  }

  if (password.length < 8) {
    return 'Password must be at least 8 characters.'
  }

  return undefined
}

export function validateLogin(values: LoginValues): AuthErrors {
  const errors: AuthErrors = {}

  const emailError = validateEmail(values.email)
  if (emailError) {
    errors.email = emailError
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  }

  return errors
}

export function validateRegister(values: RegisterValues): AuthErrors {
  const errors: AuthErrors = {}

  if (!values.name.trim()) {
    errors.name = 'Full name is required.'
  }

  const emailError = validateEmail(values.email)
  if (emailError) {
    errors.email = emailError
  }

  const passwordError = validatePassword(values.password)
  if (passwordError) {
    errors.password = passwordError
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

export function normalizeProjectValues(values: ProjectValues): ProjectValues {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
  }
}

export function validateProject(values: ProjectValues): ProjectErrors {
  const errors: ProjectErrors = {}
  const name = values.name.trim()

  if (!name) {
    errors.name = 'Project name is required.'
  } else if (name.length < PROJECT_NAME_MIN_LENGTH) {
    errors.name = `Project name must be at least ${PROJECT_NAME_MIN_LENGTH} characters.`
  } else if (name.length > PROJECT_NAME_MAX_LENGTH) {
    errors.name = `Project name cannot exceed ${PROJECT_NAME_MAX_LENGTH} characters.`
  }

  if (values.description.trim().length > PROJECT_DESCRIPTION_MAX_LENGTH) {
    errors.description = `Description cannot exceed ${PROJECT_DESCRIPTION_MAX_LENGTH} characters.`
  }

  return errors
}

export function normalizeTaskValues(values: TaskValues): TaskValues {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    status: values.status,
    priority: values.priority,
    dueDate: values.dueDate.trim(),
  }
}

export function validateTask(values: TaskValues): TaskErrors {
  const errors: TaskErrors = {}
  const title = values.title.trim()

  if (!title) {
    errors.title = 'Task title is required.'
  } else if (title.length < TASK_TITLE_MIN_LENGTH) {
    errors.title = `Task title must be at least ${TASK_TITLE_MIN_LENGTH} characters.`
  } else if (title.length > TASK_TITLE_MAX_LENGTH) {
    errors.title = `Task title cannot exceed ${TASK_TITLE_MAX_LENGTH} characters.`
  }

  if (values.description.trim().length > TASK_DESCRIPTION_MAX_LENGTH) {
    errors.description = `Description cannot exceed ${TASK_DESCRIPTION_MAX_LENGTH} characters.`
  }

  if (values.dueDate.trim() && Number.isNaN(new Date(values.dueDate.trim()).getTime())) {
    errors.dueDate = 'Enter a valid due date.'
  }

  return errors
}
