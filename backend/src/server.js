import { pathToFileURL } from 'node:url'
import app from './app.js'
import { connectDB, disconnectDB } from './config/db.js'
import { env } from './config/env.js'

export async function startServer(port = env.port) {
  await connectDB()
  console.log('MongoDB connected')

  const server = app.listen(port, () => {
    const actualPort = server.address().port
    console.log(`Kanbee API listening on http://localhost:${actualPort}`)
  })

  return server
}

async function main() {
  try {
    const server = await startServer()

    async function shutdown(signal) {
  console.log(`${signal} received, shutting down gracefully`)

  server.close(async (error) => {
    try {
      if (error) {
        console.error('Error closing server:', error)
        process.exitCode = 1
      }

      await disconnectDB()
      console.log('MongoDB disconnected')
    } catch (error) {
      console.error('Error disconnecting MongoDB:', error)
      process.exitCode = 1
    }
  })
}

    process.on('SIGINT', () => shutdown('SIGINT'))
    process.on('SIGTERM', () => shutdown('SIGTERM'))
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href

if (isDirectRun) {
  main()
}
