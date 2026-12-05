import { allowedOrigins } from '../config/env.js'
import { AppError } from '../utils/AppError.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

export function originCheck(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next()

  const origin = req.get('origin')
  if (!origin) return next()

  if (!allowedOrigins.includes(origin)) {
    return next(new AppError('Origin not allowed', 403))
  }

  next()
}