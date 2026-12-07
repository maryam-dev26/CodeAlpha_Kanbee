import { ApiError, apiRequest } from '../utils/api'
import { isRecord } from '../utils/isRecord'

const UNEXPECTED_RESPONSE_MESSAGE = 'The server returned an unexpected response. Please try again.'

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

function parseUser(value: unknown): AuthUser {
  if (
    !isRecord(value) ||
    typeof value._id !== 'string' ||
    typeof value.name !== 'string' ||
    typeof value.email !== 'string'
  ) {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return {
    id: value._id,
    name: value.name,
    email: value.email,
  }
}

function parseUserPayload(payload: unknown): AuthUser {
  const data = isRecord(payload) ? payload.data : null

  if (!isRecord(data)) {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return parseUser(data.user)
}

export async function loginUser(input: LoginInput): Promise<AuthUser> {
  const payload = await apiRequest<unknown>('/api/auth/login', {
    method: 'POST',
    body: input,
    skipAuthRefresh: true,
  })

  return parseUserPayload(payload)
}

export async function registerUser(input: RegisterInput): Promise<AuthUser> {
  const payload = await apiRequest<unknown>('/api/auth/register', {
    method: 'POST',
    body: input,
    skipAuthRefresh: true,
  })

  return parseUserPayload(payload)
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const payload = await apiRequest<unknown>('/api/auth/me')
  return parseUserPayload(payload)
}

export async function logoutUser(): Promise<void> {
  await apiRequest<unknown>('/api/auth/logout', {
    method: 'POST',
    skipAuthRefresh: true,
  })
}
