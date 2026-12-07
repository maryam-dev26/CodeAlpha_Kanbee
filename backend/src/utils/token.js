import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export function signAccessToken(userId) {
  return jwt.sign({ sub: String(userId), type: 'access' }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn,
  })
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret)
}

export function signRefreshToken(userId) {
  return jwt.sign({ sub: String(userId), type: 'refresh' }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn,
    jwtid: randomUUID(),
  })
}

export function verifyRefreshToken(token) {
  const payload = jwt.verify(token, env.jwtRefreshSecret)

  if (payload.type !== 'refresh') {
    throw new Error('Invalid refresh token')
  }

  return payload
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

export function tokensMatch(expectedHash, token) {
  if (typeof expectedHash !== 'string' || expectedHash.length === 0) return false

  const actualHash = hashToken(token)
  const expected = Buffer.from(expectedHash, 'hex')
  const actual = Buffer.from(actualHash, 'hex')

  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
