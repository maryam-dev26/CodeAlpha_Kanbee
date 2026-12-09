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
    `Could not connect to MongoDB at ${maskMongoUri(uri)}`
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
