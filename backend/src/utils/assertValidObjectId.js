import mongoose from 'mongoose'
import { AppError } from './AppError.js'

export function assertValidObjectId(id, label = 'id') {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid ${label}`, 400)
  }
}
