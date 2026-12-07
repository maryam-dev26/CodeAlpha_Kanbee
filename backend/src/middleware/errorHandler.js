import { env } from '../config/env.js'

export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal server error'
  let errors

  if (err.name === 'CastError') {
    statusCode = 400
    message = `Invalid ${err.path || 'id'}`
  } else if (err.name === 'ValidationError') {
    statusCode = 400
    message = 'Validation failed'
    errors = Object.values(err.errors).map((error) => error.message)
  } else if (err.code === 11000) {
    statusCode = 409
    message = 'A record with that value already exists'
    errors = Object.keys(err.keyValue || {}).map((field) => `Duplicate ${field}`)
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Invalid JSON body'
  }

  if (statusCode >= 500) {
    console.error(`${req.method} ${req.originalUrl} failed with an unhandled error:`, err)
    message = 'Internal server error'
    errors = undefined
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  })
}
