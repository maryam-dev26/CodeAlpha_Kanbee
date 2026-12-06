import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import {
  ACCESS_COOKIE_NAME,
  accessCookieOptions,
  clearAccessCookieOptions,
} from '../utils/cookie.js'
import { signAccessToken } from '../utils/token.js'

function issueSession(res, user) {
  const token = signAccessToken(user._id)
  res.cookie(ACCESS_COOKIE_NAME, token, accessCookieOptions())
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

  issueSession(res, user)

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

  issueSession(res, user)
  user.password = undefined

  res.status(200).json({
    success: true,
    data: { user },
  })
})

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie(ACCESS_COOKIE_NAME, clearAccessCookieOptions())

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
