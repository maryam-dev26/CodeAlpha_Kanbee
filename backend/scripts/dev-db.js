import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MongoMemoryServer } from 'mongodb-memory-server'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.resolve(currentDirectory, '..', '.mongo-data')
const port = Number(process.env.DEV_DB_PORT) || 27017

async function main() {
  await mkdir(dbPath, { recursive: true })

  const server = await MongoMemoryServer.create({
    instance: {
      port,
      dbPath,
      storageEngine: 'wiredTiger',
    },
  })

  console.log(`Kanbee dev MongoDB is running at ${server.getUri('kanbee')}`)
  console.log(`Data directory: ${dbPath}`)
  console.log('Press Ctrl+C to stop.')

  let isStopping = false

  async function stop() {
    if (isStopping) return
    isStopping = true
    await server.stop({ doCleanup: false })
    process.exit(0)
  }

  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
}

main().catch((error) => {
  console.error('Failed to start the Kanbee dev MongoDB:', error.message)
  process.exit(1)
})
