import dotenv from 'dotenv'

dotenv.config()

const nodeEnv = process.env.NODE_ENV || 'development'
const isProduction = nodeEnv === 'production'

if (isProduction && !process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI must be set in production')
}

if (isProduction && !process.env.JWT_ACCESS_SECRET) {
  throw new Error('JWT_ACCESS_SECRET must be set in production')
}

if (isProduction && !process.env.JWT_REFRESH_SECRET) {
  throw new Error('JWT_REFRESH_SECRET must be set in production')
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isProduction,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/kanbee',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev-only-insecure-secret-change-me',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-only-insecure-refresh-secret-change-me',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
}

export const allowedOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
