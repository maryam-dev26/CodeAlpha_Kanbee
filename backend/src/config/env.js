import dotenv from 'dotenv'

dotenv.config()

const nodeEnv = process.env.NODE_ENV || 'development'
const isProduction = nodeEnv === 'production'
const isDevelopmentLike = nodeEnv === 'development' || nodeEnv === 'test'
const requiresSecureSecrets = !isDevelopmentLike

const DEV_ACCESS_SECRET = 'dev-only-insecure-secret-change-me'
const DEV_REFRESH_SECRET = 'dev-only-insecure-refresh-secret-change-me'
const MIN_SECRET_LENGTH = 32

const INSECURE_SECRET_VALUES = new Set([
  DEV_ACCESS_SECRET,
  DEV_REFRESH_SECRET,
  'replace-with-a-long-random-string',
  'replace-with-a-different-long-random-string',
  'change-me',
  'changeme',
  'secret',
])

function readEnv(name) {
  const value = process.env[name]
  return typeof value === 'string' ? value.trim() : ''
}

const mongoUriEnv = readEnv('MONGODB_URI')
const clientUrlEnv = readEnv('CLIENT_URL')
const accessSecretEnv = readEnv('JWT_ACCESS_SECRET')
const refreshSecretEnv = readEnv('JWT_REFRESH_SECRET')

const configErrors = []

function validateSecret(name, value) {
  if (!value) {
    configErrors.push(`${name} must be set outside development and test environments`)
    return
  }

  if (value.length < MIN_SECRET_LENGTH) {
    configErrors.push(`${name} must be at least ${MIN_SECRET_LENGTH} characters long`)
  }

  if (INSECURE_SECRET_VALUES.has(value)) {
    configErrors.push(`${name} must not use a default or placeholder value`)
  }
}

if (requiresSecureSecrets) {
  validateSecret('JWT_ACCESS_SECRET', accessSecretEnv)
  validateSecret('JWT_REFRESH_SECRET', refreshSecretEnv)

  if (accessSecretEnv && refreshSecretEnv && accessSecretEnv === refreshSecretEnv) {
    configErrors.push('JWT_REFRESH_SECRET must be different from JWT_ACCESS_SECRET')
  }
}

if (isProduction) {
  if (!mongoUriEnv) {
    configErrors.push('MONGODB_URI must be set in production')
  }

  if (!clientUrlEnv) {
    configErrors.push('CLIENT_URL must be set in production')
  }
}

if (configErrors.length > 0) {
  throw new Error(
    `Invalid environment configuration:\n- ${configErrors.join('\n- ')}`,
  )
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isProduction,
  mongoUri: mongoUriEnv || 'mongodb://127.0.0.1:27017/kanbee',
  jwtAccessSecret: accessSecretEnv || DEV_ACCESS_SECRET,
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshSecret: refreshSecretEnv || DEV_REFRESH_SECRET,
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  clientUrl: clientUrlEnv || 'http://localhost:5173',
}

export const allowedOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
