import { test } from 'node:test'
import assert from 'node:assert/strict'
import { errorHandler } from '../src/middleware/errorHandler.js'
import { AppError } from '../src/utils/AppError.js'

function createResponse() {
  return {
    statusCode: undefined,
    body: undefined,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
  }
}

const request = { method: 'POST', originalUrl: '/api/auth/register' }

test('logs unhandled 500 errors and hides internal details from the client', (t) => {
  const log = t.mock.method(console, 'error', () => {})
  const error = Object.assign(
    new Error('user is not allowed to do action [find] on [kanbee.users]'),
    { code: 8000, codeName: 'AtlasError' },
  )
  const res = createResponse()

  errorHandler(error, request, res, () => {})

  assert.equal(res.statusCode, 500)
  assert.deepEqual(res.body, { success: false, message: 'Internal server error' })
  assert.equal(log.mock.callCount(), 1)
  assert.equal(log.mock.calls[0].arguments[1], error)
})

test('preserves expected client error messages and does not log them as crashes', (t) => {
  const log = t.mock.method(console, 'error', () => {})
  const res = createResponse()

  errorHandler(new AppError('Project name is required', 400), request, res, () => {})

  assert.equal(res.statusCode, 400)
  assert.deepEqual(res.body, { success: false, message: 'Project name is required' })
  assert.equal(log.mock.callCount(), 0)
})

test('maps duplicate key errors to a 409 without leaking the database message', (t) => {
  t.mock.method(console, 'error', () => {})
  const error = Object.assign(new Error('E11000 duplicate key error collection: kanbee.users'), {
    code: 11000,
    keyValue: { email: 'duplicate@example.com' },
  })
  const res = createResponse()

  errorHandler(error, request, res, () => {})

  assert.equal(res.statusCode, 409)
  assert.equal(res.body.message, 'A record with that value already exists')
  assert.deepEqual(res.body.errors, ['Duplicate email'])
})
