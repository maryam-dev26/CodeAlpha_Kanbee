import { isRecord } from './isRecord'

const DEFAULT_API_URL = 'http://localhost:5000'

const configuredBaseUrl: string | undefined = import.meta.env.VITE_API_URL

export const API_BASE_URL = (configuredBaseUrl?.trim() || DEFAULT_API_URL).replace(/\/+$/, '')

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

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, headers, ...requestOptions } = options
  const requestHeaders = new Headers(headers)
  requestHeaders.set('Accept', 'application/json')

  if (body !== undefined) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  let response: Response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      credentials: 'include',
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Unable to connect to the server. Check your connection and try again.', 0)
  }

  let responseText: string

  try {
    responseText = await response.text()
  } catch {
    throw new ApiError('Unable to read the response from the server. Please try again.', 0)
  }

  let payload: unknown = null

  if (responseText) {
    try {
      payload = JSON.parse(responseText)
    } catch {
      throw new ApiError(
        'The server returned an unexpected response. Please try again.',
        response.status,
      )
    }
  }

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
