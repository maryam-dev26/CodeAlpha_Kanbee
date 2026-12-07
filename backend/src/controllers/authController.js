import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  accessCookieOptions,
  clearAccessCookieOptions,
  clearRefreshCookieOptions,
  refreshCookieOptions,
} from '../utils/cookie.js'
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  tokensMatch,
  verifyRefreshToken,
} from '../utils/token.js'

async function issueSession(res, user) {
  const accessToken = signAccessToken(user._id)
  const refreshToken = signRefreshToken(user._id)

  user.refreshTokenHash = hashToken(refreshToken)
  await user.save({ validateBeforeSave: false })

  res.cookie(ACCESS_COOKIE_NAME, accessToken, accessCookieOptions())
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions())
}

function clearSessionCookies(res) {
  res.clearCookie(ACCESS_COOKIE_NAME, clearAccessCookieOptions())
  res.clearCookie(REFRESH_COOKIE_NAME, clearRefreshCookieOptions())
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {}

  if (!name || !email || !password) {
    throw new AppError('Name, email and password are required', 400)
  }

  if (typeof password !== 'string' || password.length < 8) {
    throw new AppError('Password must be at least 8 characters', 400)
  }

  if (password.length > 72) {
    throw new AppError('Password cannot exceed 72 characters', 400)
  }

  const normalizedEmail = String(email).toLowerCase().trim()

  const existingUser = await User.findOne({ email: normalizedEmail })
  if (existingUser) {
    throw new AppError('An account with this email already exists', 409)
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
  })

  await issueSession(res, user)

  res.status(201).json({
    success: true,
    data: { user },
  })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    throw new AppError('Email and password are required', 400)
  }

  const normalizedEmail = String(email).toLowerCase().trim()
  const user = await User.findOne({ email: normalizedEmail }).select('+password')

  if (!user) {
    throw new AppError('Invalid email or password', 401)
  }

  const isMatch = await user.comparePassword(String(password))
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401)
  }

  await issueSession(res, user)
  user.password = undefined

  res.status(200).json({
    success: true,
    data: { user },
  })
})

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME]

  if (!token) {
    throw new AppError('Not authenticated', 401)
  }

  let payload
  try {
    payload = verifyRefreshToken(token)
  } catch {
    clearSessionCookies(res)
    throw new AppError('Invalid or expired session', 401)
  }

  const user = await User.findById(payload.sub).select('+refreshTokenHash')

  if (!user || !tokensMatch(user.refreshTokenHash, token)) {
    clearSessionCookies(res)
    throw new AppError('Invalid or expired session', 401)
  }

  await issueSession(res, user)

  res.status(200).json({
    success: true,
    data: { user },
  })
})

export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME]

  if (token) {
    try {
      const payload = verifyRefreshToken(token)
      await User.updateOne({ _id: payload.sub }, { $unset: { refreshTokenHash: 1 } })
    } catch {
      // The refresh token is already invalid, so there is no session to revoke.
    }
  }

  clearSessionCookies(res)

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  })
})

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  })
})
