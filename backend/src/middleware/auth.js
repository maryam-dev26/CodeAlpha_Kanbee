import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ACCESS_COOKIE_NAME } from '../utils/cookie.js'
import { verifyAccessToken } from '../utils/token.js'
import User from '../models/User.js'

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[ACCESS_COOKIE_NAME]

  if (!token) {
    throw new AppError('Not authenticated', 401)
  }

  let payload
  try {
    payload = verifyAccessToken(token)
  } catch {
    throw new AppError('Invalid or expired session', 401)
  }

  const user = await User.findById(payload.sub)
  if (!user) {
    throw new AppError('User no longer exists', 401)
  }

  req.user = user
  next()
})
