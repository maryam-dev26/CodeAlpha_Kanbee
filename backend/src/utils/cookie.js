import { env } from '../config/env.js'

export const ACCESS_COOKIE_NAME = 'accessToken'

function durationToMs(value) {
  const match = /^(\d+)([smhd])$/.exec(String(value).trim())
  if (!match) return 7 * 24 * 60 * 60 * 1000
  const amount = Number(match[1])
  const unitMs = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }
  return amount * unitMs[match[2]]
}

export function accessCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: durationToMs(env.jwtAccessExpiresIn),
    path: '/',
  }
}

export function clearAccessCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  }
}
