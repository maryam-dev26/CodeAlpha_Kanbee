import { describe, expect, it } from 'vitest'
import { resolveApiBaseUrl } from '../src/utils/api'

describe('resolveApiBaseUrl', () => {
  it('uses the same-origin path when VITE_API_URL is empty in production', () => {
    expect(resolveApiBaseUrl('', false)).toBe('')
    expect(resolveApiBaseUrl('   ', false)).toBe('')
    expect(resolveApiBaseUrl(undefined, false)).toBe('')
  })

  it('falls back to the local API URL in development when unset or empty', () => {
    expect(resolveApiBaseUrl('', true)).toBe('http://localhost:5000')
    expect(resolveApiBaseUrl(undefined, true)).toBe('http://localhost:5000')
  })

  it('keeps an explicit API URL and removes trailing slashes', () => {
    expect(resolveApiBaseUrl('https://kanbee.onrender.com', false)).toBe(
      'https://kanbee.onrender.com',
    )
    expect(resolveApiBaseUrl('  https://kanbee.onrender.com///  ', false)).toBe(
      'https://kanbee.onrender.com',
    )
    expect(resolveApiBaseUrl('http://localhost:5000/', true)).toBe(
      'http://localhost:5000',
    )
  })
})
