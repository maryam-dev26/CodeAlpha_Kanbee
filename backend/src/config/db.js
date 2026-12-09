import mongoose from 'mongoose'
import { env } from './env.js'

export function maskMongoUri(uri) {
  if (!uri) return '(not set)'

  return uri
    .replace(/\/\/[^@/]*@/, '//***:***@')
    .replace(
      /([?&](?:password|authMechanismProperties|tlsCertificateKeyFilePassword)=)[^&]*/gi,
      '$1***',
    )
}

function connectionHint(uri) {
  return [
    `Could not connect to MongoDB at ${maskMongoUri(uri)}`,
    '  - For the repo-local dev database, run "npm run db:dev" in another terminal first',
    '  - For an existing MongoDB, make sure it is running and MONGODB_URI in backend/.env is correct',
    '  - For Atlas, make sure the database user has read/write access to this database',
  ].join('\n')
}

export async function connectDB() {
  mongoose.set('strictQuery', true)

  try {
    await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 })
  } catch (error) {
    const wrapped = new Error(`${error.message}\n${connectionHint(env.mongoUri)}`)
    wrapped.cause = error
    throw wrapped
  }

  return mongoose.connection
}

export async function disconnectDB() {
  await mongoose.disconnect()
}
