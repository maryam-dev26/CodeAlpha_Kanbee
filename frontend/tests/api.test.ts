import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiRequest, setSessionExpiredHandler } from '../src/utils/api'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function isRefreshRequest(input: RequestInfo | URL): boolean {
  return String(input).endsWith('/api/auth/refresh')
}

describe('apiRequest authentication refresh', () => {
  beforeEach(() => {
    setSessionExpiredHandler(null)
  })

  afterEach(() => {
    setSessionExpiredHandler(null)
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('refreshes the session once and retries the original request', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Not authenticated' }))
      .mockResolvedValueOnce(jsonResponse(200, { success: true }))
      .mockResolvedValueOnce(jsonResponse(200, { success: true, data: { ok: true } }))

    vi.stubGlobal('fetch', fetchMock)

    const result = await apiRequest<{ data: { ok: boolean } }>('/api/projects')

    expect(result).toEqual({ success: true, data: { ok: true } })
    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: 'include' })
    expect(isRefreshRequest(fetchMock.mock.calls[1][0])).toBe(true)
    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      method: 'POST',
      credentials: 'include',
    })
    expect(fetchMock.mock.calls[2][1]).toMatchObject({ credentials: 'include' })
  })

  it('shares a single refresh request between concurrent 401 responses', async () => {
    let refreshCount = 0
    let releaseRefresh: () => void = () => {}
    const refreshGate = new Promise<void>((resolve) => {
      releaseRefresh = resolve
    })
    const attempts = new Map<string, number>()

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (isRefreshRequest(input)) {
        refreshCount += 1
        await refreshGate
        return jsonResponse(200, { success: true })
      }

      const path = String(input)
      const attempt = (attempts.get(path) ?? 0) + 1
      attempts.set(path, attempt)

      if (attempt === 1) {
        return jsonResponse(401, { message: 'Not authenticated' })
      }

      return jsonResponse(200, { success: true, data: { path } })
    })

    vi.stubGlobal('fetch', fetchMock)

    const firstRequest = apiRequest('/api/projects')
    const secondRequest = apiRequest('/api/auth/me')

    await vi.waitFor(() => expect(refreshCount).toBe(1))
    releaseRefresh()

    await expect(firstRequest).resolves.toBeTruthy()
    await expect(secondRequest).resolves.toBeTruthy()
    expect(refreshCount).toBe(1)
  })

  it('marks the session expired and stops when the refresh fails', async () => {
    const sessionExpired = vi.fn()
    setSessionExpiredHandler(sessionExpired)

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Not authenticated' }))
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Invalid or expired session' }))

    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/api/projects')).rejects.toMatchObject({ status: 401 })
    expect(sessionExpired).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('does not refresh auth endpoints such as login', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Invalid email or password' }))

    vi.stubGlobal('fetch', fetchMock)

    await expect(
      apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: 'a@example.com', password: 'wrong-password' },
        skipAuthRefresh: true,
      }),
    ).rejects.toMatchObject({
      status: 401,
      message: 'Invalid email or password',
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not retry the refresh endpoint itself', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Invalid or expired session' }))

    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/api/auth/refresh')).rejects.toMatchObject({ status: 401 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not clear the session when the refresh request is unreachable', async () => {
    const sessionExpired = vi.fn()
    setSessionExpiredHandler(sessionExpired)

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Not authenticated' }))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))

    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/api/projects')).rejects.toMatchObject({ status: 401 })
    expect(sessionExpired).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
