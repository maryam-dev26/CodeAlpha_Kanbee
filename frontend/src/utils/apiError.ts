import { ApiError } from './api'

export interface RequestErrorInfo {
  message: string
  details: string[]
  isAuthError: boolean
}

export function getFormErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'Something went wrong. Please try again.'
  }

  if (error.details.length > 0) {
    return `${error.message}: ${error.details.join(' ')}`
  }

  return error.message
}

export function getRequestErrorInfo(error: unknown): RequestErrorInfo {
  if (!(error instanceof ApiError)) {
    return {
      message: 'Something went wrong. Please try again.',
      details: [],
      isAuthError: false,
    }
  }

  if (error.status === 401) {
    return {
      message: 'Your session has expired. Please sign in again.',
      details: [],
      isAuthError: true,
    }
  }

  if (error.status === 403) {
    return {
      message: 'You do not have permission to perform this action.',
      details: [],
      isAuthError: false,
    }
  }

  return {
    message: error.message,
    details: error.details,
    isAuthError: false,
  }
}
