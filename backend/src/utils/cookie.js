import { env } from '../config/env.js'

export const ACCESS_COOKIE_NAME = 'accessToken'
export const REFRESH_COOKIE_NAME = 'refreshToken'

const REFRESH_COOKIE_PATH = '/api/auth'

function durationToMs(value) {
  const match = /^(\d+)([smhd])$/.exec(String(value).trim())
  if (!match) return 7 * 24 * 60 * 60 * 1000
  const amount = Number(match[1])
  const unitMs = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }
  return amount * unitMs[match[2]]
}

function baseCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
  }
}

export function accessCookieOptions() {
  return {
    ...baseCookieOptions(),
    maxAge: durationToMs(env.jwtAccessExpiresIn),
    path: '/',
  }
}

export function clearAccessCookieOptions() {
  return {
    ...baseCookieOptions(),
    path: '/',
  }
}

export function refreshCookieOptions() {
  return {
    ...baseCookieOptions(),
    maxAge: durationToMs(env.jwtRefreshExpiresIn),
    path: REFRESH_COOKIE_PATH,
  }
}

export function clearRefreshCookieOptions() {
  return {
    ...baseCookieOptions(),
    path: REFRESH_COOKIE_PATH,
  }
}
