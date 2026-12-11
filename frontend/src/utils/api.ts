import { isRecord } from './isRecord'

const DEV_API_URL = 'http://localhost:5000'
const REFRESH_PATH = '/api/auth/refresh'

export function resolveApiBaseUrl(
  configuredBaseUrl: string | undefined,
  isDev: boolean,
): string {
  const configured = configuredBaseUrl?.trim()

  if (configured) {
    return configured.replace(/\/+$/, '')
  }

  return isDev ? DEV_API_URL : ''
}

export const API_BASE_URL = resolveApiBaseUrl(
  import.meta.env.VITE_API_URL,
  import.meta.env.DEV,
)

export class ApiError extends Error {
  readonly status: number
  readonly details: string[]

  constructor(message: string, status: number, details: string[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body' | 'headers'> {
  body?: unknown
  headers?: HeadersInit
  skipAuthRefresh?: boolean
}

type RefreshResult = 'refreshed' | 'unauthenticated' | 'unavailable'

type SessionExpiredHandler = () => void

let sessionExpiredHandler: SessionExpiredHandler | null = null
let refreshInFlight: Promise<RefreshResult> | null = null

export function setSessionExpiredHandler(handler: SessionExpiredHandler | null) {
  sessionExpiredHandler = handler
}

function extractErrorDetails(payload: unknown): string[] {
  if (!isRecord(payload) || !Array.isArray(payload.errors)) {
    return []
  }

  return payload.errors.filter(
    (detail): detail is string => typeof detail === 'string' && detail.trim() !== '',
  )
}

function extractErrorMessage(payload: unknown, status: number): string {
  if (status >= 500) {
    return 'Something went wrong on our end. Please try again.'
  }

  if (isRecord(payload) && typeof payload.message === 'string' && payload.message.trim()) {
    return payload.message
  }

  if (status === 404) {
    return 'The requested resource was not found.'
  }

  return 'The request could not be completed. Please try again.'
}

async function performRefresh(): Promise<RefreshResult> {
  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}${REFRESH_PATH}`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
  } catch {
    return 'unavailable'
  }

  if (response.status === 401) {
    sessionExpiredHandler?.()
    return 'unauthenticated'
  }

  return response.ok ? 'refreshed' : 'unavailable'
}

function refreshSession(): Promise<RefreshResult> {
  if (!refreshInFlight) {
    refreshInFlight = performRefresh().finally(() => {
      refreshInFlight = null
    })
  }

  return refreshInFlight
}

function parseResponseBody(responseText: string, status: number): unknown {
  if (!responseText) return null

  try {
    return JSON.parse(responseText)
  } catch {
    throw new ApiError(
      'The server returned an unexpected response. Please try again.',
      status,
    )
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, headers, skipAuthRefresh = false, ...requestOptions } = options
  const requestHeaders = new Headers(headers)
  requestHeaders.set('Accept', 'application/json')

  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  async function sendRequest(): Promise<Response> {
    try {
      return await fetch(`${API_BASE_URL}${path}`, {
        ...requestOptions,
        credentials: 'include',
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      })
    } catch {
      throw new ApiError('Unable to connect to the server. Check your connection and try again.', 0)
    }
  }

  const canRefresh = !skipAuthRefresh && path !== REFRESH_PATH
  let response = await sendRequest()

  if (response.status === 401 && canRefresh) {
    const result = await refreshSession()

    if (result === 'refreshed') {
      response = await sendRequest()

      if (response.status === 401) {
        sessionExpiredHandler?.()
      }
    }
  }

  let responseText: string

  try {
    responseText = await response.text()
  } catch {
    throw new ApiError('Unable to read the response from the server. Please try again.', 0)
  }

  const payload = parseResponseBody(responseText, response.status)

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(payload, response.status),
      response.status,
      extractErrorDetails(payload),
    )
  }

  if (payload === null) {
    throw new ApiError(
      'The server returned an empty response. Please try again.',
      response.status,
    )
  }

  return payload as T
}
