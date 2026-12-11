import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'

const envModuleUrl = pathToFileURL(
  fileURLToPath(new URL('../src/config/env.js', import.meta.url)),
).href

const STRONG_ACCESS_SECRET = 'a'.repeat(48)
const STRONG_REFRESH_SECRET = 'b'.repeat(48)

const BASE_ENV = {
  PATH: process.env.PATH,
  SystemRoot: process.env.SystemRoot,
  TEMP: process.env.TEMP,
  TMP: process.env.TMP,
  USERPROFILE: process.env.USERPROFILE,
}

function loadEnvModule(overrides) {
  const cwd = mkdtempSync(join(tmpdir(), 'kanbee-env-'))
  const script = `
    try {
      const mod = await import(${JSON.stringify(envModuleUrl)})
      console.log('ENV_OK')
      console.log(JSON.stringify({
        clientUrl: mod.env.clientUrl,
        hasAccessSecret: Boolean(mod.env.jwtAccessSecret),
        hasRefreshSecret: Boolean(mod.env.jwtRefreshSecret),
      }))
    } catch (error) {
      console.error(error.message)
      process.exitCode = 1
    }
  `

  return spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    cwd,
    env: { ...BASE_ENV, ...overrides },
    encoding: 'utf8',
  })
}

function readPayload(result) {
  const line = result.stdout.trim().split(/\r?\n/).pop()
  return JSON.parse(line)
}

test('development uses local defaults when no secrets are configured', () => {
  const result = loadEnvModule({ NODE_ENV: 'development' })

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /ENV_OK/)

  const payload = readPayload(result)
  assert.equal(payload.clientUrl, 'http://localhost:5173')
  assert.equal(payload.hasAccessSecret, true)
  assert.equal(payload.hasRefreshSecret, true)
})

test('test environment also keeps local defaults', () => {
  const result = loadEnvModule({ NODE_ENV: 'test' })

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /ENV_OK/)
})

test('production requires JWT access and refresh secrets', () => {
  const result = loadEnvModule({
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/kanbee',
    CLIENT_URL: 'https://kanbee.example.com',
  })

  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /JWT_ACCESS_SECRET must be set/)
  assert.match(result.stderr, /JWT_REFRESH_SECRET must be set/)
})

test('production rejects weak and default secrets', () => {
  const result = loadEnvModule({
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/kanbee',
    CLIENT_URL: 'https://kanbee.example.com',
    JWT_ACCESS_SECRET: 'short',
    JWT_REFRESH_SECRET: 'dev-only-insecure-refresh-secret-change-me',
  })

  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /JWT_ACCESS_SECRET must be at least 32 characters long/)
  assert.match(result.stderr, /JWT_REFRESH_SECRET must not use a default or placeholder value/)
})

test('production rejects secrets that share the same value', () => {
  const result = loadEnvModule({
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/kanbee',
    CLIENT_URL: 'https://kanbee.example.com',
    JWT_ACCESS_SECRET: STRONG_ACCESS_SECRET,
    JWT_REFRESH_SECRET: STRONG_ACCESS_SECRET,
  })

  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /JWT_REFRESH_SECRET must be different from JWT_ACCESS_SECRET/)
})

test('production requires MONGODB_URI and CLIENT_URL', () => {
  const result = loadEnvModule({
    NODE_ENV: 'production',
    JWT_ACCESS_SECRET: STRONG_ACCESS_SECRET,
    JWT_REFRESH_SECRET: STRONG_REFRESH_SECRET,
  })

  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /MONGODB_URI must be set in production/)
  assert.match(result.stderr, /CLIENT_URL must be set in production/)
})

test('production accepts strong secrets and required variables', () => {
  const result = loadEnvModule({
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/kanbee',
    CLIENT_URL: 'https://kanbee.example.com',
    JWT_ACCESS_SECRET: STRONG_ACCESS_SECRET,
    JWT_REFRESH_SECRET: STRONG_REFRESH_SECRET,
  })

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /ENV_OK/)

  const payload = readPayload(result)
  assert.equal(payload.clientUrl, 'https://kanbee.example.com')
  assert.equal(payload.hasAccessSecret, true)
  assert.equal(payload.hasRefreshSecret, true)
})

test('configuration errors never echo secret values', () => {
  const leakedCandidate = 'leaky-secret-xyz'
  const result = loadEnvModule({
    NODE_ENV: 'production',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/kanbee',
    CLIENT_URL: 'https://kanbee.example.com',
    JWT_ACCESS_SECRET: leakedCandidate,
    JWT_REFRESH_SECRET: STRONG_REFRESH_SECRET,
  })

  assert.notEqual(result.status, 0)
  assert.doesNotMatch(result.stdout + result.stderr, new RegExp(leakedCandidate))
})
