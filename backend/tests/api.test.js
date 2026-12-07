import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

process.env.NODE_ENV = 'test'
process.env.JWT_ACCESS_SECRET = 'test-only-secret-not-for-production-0123456789'
process.env.JWT_ACCESS_EXPIRES_IN = '15m'
process.env.JWT_REFRESH_SECRET = 'test-only-refresh-secret-not-for-production-9876543210'
process.env.JWT_REFRESH_EXPIRES_IN = '7d'
process.env.CLIENT_URL = 'http://localhost:5173'

function findSetCookie(res, name) {
  const cookies = res.headers['set-cookie'] || []
  return cookies.find((cookie) => cookie.startsWith(`${name}=`)) || null
}

function readCookie(res, name) {
  const header = findSetCookie(res, name)
  return header ? header.split(';')[0] : null
}

let mongo
let app
let User
let Project
let Task
let startServer

before(async () => {
  mongo = await MongoMemoryServer.create()
  process.env.MONGODB_URI = mongo.getUri('kanbee-test')

  const db = await import('../src/config/db.js')
  await db.connectDB()

  ;({ default: app } = await import('../src/app.js'))
  ;({ default: User } = await import('../src/models/User.js'))
  ;({ default: Project } = await import('../src/models/Project.js'))
  ;({ default: Task } = await import('../src/models/Task.js'))
  ;({ startServer } = await import('../src/server.js'))
})

after(async () => {
  await mongoose.disconnect()
  if (mongo) await mongo.stop()
})

test('Kanbee backend end-to-end', async (t) => {
  const agentA = request.agent(app)
  const agentB = request.agent(app)
  let userA
  let projectA
  let taskA

  await t.test('health check responds', async () => {
    const res = await request(app).get('/api/health')
    assert.equal(res.status, 200)
    assert.equal(res.body.success, true)
    assert.equal(res.body.data.status, 'ok')
  })

  await t.test('allows credentialed requests from the configured client origin', async () => {
    const res = await request(app)
      .options('/api/projects')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST')

    assert.equal(res.status, 204)
    assert.equal(res.headers['access-control-allow-origin'], 'http://localhost:5173')
    assert.equal(res.headers['access-control-allow-credentials'], 'true')
  })

  await t.test('protected routes reject unauthenticated requests', async () => {
    const res = await request(app).get('/api/projects')
    assert.equal(res.status, 401)
    assert.equal(res.body.success, false)
  })

  await t.test('registers a user, hashes the password and sets an http-only cookie', async () => {
    const res = await agentA.post('/api/auth/register').send({
      name: 'Alice Intern',
      email: 'Alice@Example.com',
      password: 'supersecret1',
    })

    assert.equal(res.status, 201)
    assert.equal(res.body.data.user.email, 'alice@example.com')
    assert.equal(res.body.data.user.password, undefined)
    assert.ok(res.headers['set-cookie'])
    assert.match(res.headers['set-cookie'].join(';'), /HttpOnly/i)

    const accessCookie = findSetCookie(res, 'accessToken')
    const refreshCookie = findSetCookie(res, 'refreshToken')
    assert.ok(accessCookie)
    assert.ok(refreshCookie)
    assert.match(accessCookie, /SameSite=Lax/i)
    assert.match(refreshCookie, /SameSite=Lax/i)
    assert.match(refreshCookie, /Path=\/api\/auth/i)
    assert.doesNotMatch(accessCookie, /Secure/i)
    assert.doesNotMatch(refreshCookie, /Secure/i)

    userA = res.body.data.user

    const stored = await User.findById(userA._id).select('+password')
    assert.notEqual(stored.password, 'supersecret1')
    assert.match(stored.password, /^\$2[aby]\$/)
  })

  await t.test('rejects duplicate email registration', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Two',
      email: 'alice@example.com',
      password: 'anotherpass1',
    })
    assert.equal(res.status, 409)
  })

  await t.test('rejects invalid registration input', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'missing-fields@example.com' })
    assert.equal(res.status, 400)
  })

  await t.test('rejects a password longer than 72 characters', async () => {
    const email = 'long-password@example.com'
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Long Password',
        email,
        password: 'a'.repeat(73),
      })

    assert.equal(res.status, 400)
    assert.equal(res.body.success, false)
    assert.equal(res.body.message, 'Password cannot exceed 72 characters')

    const registered = await User.countDocuments({ email })
    assert.equal(registered, 0)
  })

  await t.test('accepts a password of exactly 72 characters', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Max Password',
        email: 'max-password@example.com',
        password: 'b'.repeat(72),
      })

    assert.equal(res.status, 201)
    assert.equal(res.body.data.user.email, 'max-password@example.com')
  })

  await t.test('rejects a wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'wrongpassword' })
    assert.equal(res.status, 401)
  })

  await t.test('logs in and returns the current user', async () => {
    const loginRes = await agentA
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'supersecret1' })
    assert.equal(loginRes.status, 200)
    assert.equal(loginRes.body.data.user.password, undefined)

    const meRes = await agentA.get('/api/auth/me')
    assert.equal(meRes.status, 200)
    assert.equal(meRes.body.data.user.email, 'alice@example.com')
  })

  await t.test('me rejects unauthenticated requests', async () => {
    const res = await request(app).get('/api/auth/me')
    assert.equal(res.status, 401)
  })

  await t.test('creates a project with the authenticated user as owner', async () => {
    const res = await agentA.post('/api/projects').send({
      name: 'Kanbee Launch',
      description: 'Ship day one',
      owner: '000000000000000000000000',
    })
    assert.equal(res.status, 201)
    assert.equal(res.body.data.project.name, 'Kanbee Launch')
    assert.equal(res.body.data.project.owner, userA._id)
    projectA = res.body.data.project
  })

  await t.test('rejects a project without a name', async () => {
    const res = await agentA.post('/api/projects').send({ description: 'no name' })
    assert.equal(res.status, 400)
  })

  await t.test('lists and reads projects', async () => {
    const list = await agentA.get('/api/projects')
    assert.equal(list.status, 200)
    assert.equal(list.body.data.projects.length, 1)

    const one = await agentA.get(`/api/projects/${projectA._id}`)
    assert.equal(one.status, 200)
    assert.equal(one.body.data.project._id, projectA._id)
  })

  await t.test('handles an invalid project id', async () => {
    const res = await agentA.get('/api/projects/not-a-real-id')
    assert.equal(res.status, 400)
  })

  await t.test('updates a project and ignores owner changes', async () => {
    const res = await agentA.patch(`/api/projects/${projectA._id}`).send({
      name: 'Kanbee Launch v2',
      owner: '000000000000000000000000',
    })
    assert.equal(res.status, 200)
    assert.equal(res.body.data.project.name, 'Kanbee Launch v2')
    assert.equal(res.body.data.project.owner, userA._id)
  })

  await t.test('creates a task with default status and priority', async () => {
    const res = await agentA.post('/api/tasks').send({
      title: 'Build task API',
      description: 'CRUD plus filters',
      project: projectA._id,
    })
    assert.equal(res.status, 201)
    assert.equal(res.body.data.task.status, 'todo')
    assert.equal(res.body.data.task.priority, 'medium')
    assert.equal(res.body.data.task.project, projectA._id)
    assert.equal(res.body.data.task.owner, userA._id)
    taskA = res.body.data.task
  })

  await t.test('rejects invalid task status and priority', async () => {
    const badStatus = await agentA.post('/api/tasks').send({
      title: 'Bad status task',
      project: projectA._id,
      status: 'blocked',
    })
    assert.equal(badStatus.status, 400)

    const badPriority = await agentA.post('/api/tasks').send({
      title: 'Bad priority task',
      project: projectA._id,
      priority: 'urgent',
    })
    assert.equal(badPriority.status, 400)
  })

  await t.test('rejects task creation for an unknown project', async () => {
    const res = await agentA.post('/api/tasks').send({
      title: 'Ghost task',
      project: '64b7f9f9f9f9f9f9f9f9f9f9',
    })
    assert.equal(res.status, 404)
  })

  await t.test('lists tasks and filters by status and priority', async () => {
    const all = await agentA.get(`/api/tasks/project/${projectA._id}`)
    assert.equal(all.status, 200)
    assert.equal(all.body.data.tasks.length, 1)

    const todo = await agentA.get(`/api/tasks/project/${projectA._id}?status=todo`)
    assert.equal(todo.body.data.tasks.length, 1)

    const done = await agentA.get(`/api/tasks/project/${projectA._id}?status=done`)
    assert.equal(done.body.data.tasks.length, 0)

    const bad = await agentA.get(`/api/tasks/project/${projectA._id}?priority=urgent`)
    assert.equal(bad.status, 400)
  })

  await t.test('updates a task but not its owner or project', async () => {
    const res = await agentA.patch(`/api/tasks/${taskA._id}`).send({
      title: 'Build task API (done)',
      status: 'done',
      priority: 'high',
      owner: '000000000000000000000000',
      project: '000000000000000000000000',
    })
    assert.equal(res.status, 200)
    assert.equal(res.body.data.task.status, 'done')
    assert.equal(res.body.data.task.priority, 'high')
    assert.equal(res.body.data.task.owner, userA._id)
    assert.equal(res.body.data.task.project, projectA._id)
  })

  await t.test('blocks cross-user access to projects and tasks', async () => {
    const reg = await agentB.post('/api/auth/register').send({
      name: 'Bob Other',
      email: 'bob@example.com',
      password: 'bobpassword1',
    })
    assert.equal(reg.status, 201)

    const projectRes = await agentB.get(`/api/projects/${projectA._id}`)
    assert.equal(projectRes.status, 404)

    const taskRes = await agentB.get(`/api/tasks/${taskA._id}`)
    assert.equal(taskRes.status, 404)

    const createRes = await agentB
      .post('/api/tasks')
      .send({ title: 'Intruder task', project: projectA._id })
    assert.equal(createRes.status, 404)

    const listRes = await agentB.get(`/api/tasks/project/${projectA._id}`)
    assert.equal(listRes.status, 404)
  })

  await t.test('deleting a project also deletes its tasks', async () => {
    const del = await agentA.delete(`/api/projects/${projectA._id}`)
    assert.equal(del.status, 200)

    const remaining = await Task.countDocuments({ project: projectA._id })
    assert.equal(remaining, 0)

    const gone = await agentA.get(`/api/projects/${projectA._id}`)
    assert.equal(gone.status, 404)
  })

  await t.test('deletes a task', async () => {
    const projectRes = await agentA.post('/api/projects').send({ name: 'Temp project' })
    assert.equal(projectRes.status, 201)
    const tempProject = projectRes.body.data.project

    const taskRes = await agentA
      .post('/api/tasks')
      .send({ title: 'Temp task', project: tempProject._id })
    assert.equal(taskRes.status, 201)
    const tempTask = taskRes.body.data.task

    const del = await agentA.delete(`/api/tasks/${tempTask._id}`)
    assert.equal(del.status, 200)

    const gone = await agentA.get(`/api/tasks/${tempTask._id}`)
    assert.equal(gone.status, 404)
  })

  await t.test('handles malformed JSON bodies', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{"name": "broken"')
    assert.equal(res.status, 400)
  })

  await t.test('rejects a refresh request without a refresh cookie', async () => {
    const res = await request(app).post('/api/auth/refresh')
    assert.equal(res.status, 401)
    assert.equal(res.body.success, false)
  })

  await t.test('rejects a malformed refresh token and clears cookies', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', 'refreshToken=not-a-real-token')

    assert.equal(res.status, 401)
    assert.equal(res.body.success, false)
    assert.ok(findSetCookie(res, 'accessToken'))
    assert.ok(findSetCookie(res, 'refreshToken'))
  })

  await t.test('refreshes an expired access session and rotates the refresh token', async () => {
    const loginRes = await agentA
      .post('/api/auth/login')
      .send({ email: 'alice@example.com', password: 'supersecret1' })
    assert.equal(loginRes.status, 200)

    const previousRefreshToken = readCookie(loginRes, 'refreshToken')
    assert.ok(previousRefreshToken)

    const refreshRes = await agentA.post('/api/auth/refresh')
    assert.equal(refreshRes.status, 200)
    assert.equal(refreshRes.body.data.user.email, 'alice@example.com')

    const nextRefreshToken = readCookie(refreshRes, 'refreshToken')
    assert.ok(nextRefreshToken)
    assert.notEqual(nextRefreshToken, previousRefreshToken)

    const meRes = await agentA.get('/api/auth/me')
    assert.equal(meRes.status, 200)
    assert.equal(meRes.body.data.user.email, 'alice@example.com')

    const created = await agentA
      .post('/api/projects')
      .send({ name: 'Project after refresh' })
    assert.equal(created.status, 201)

    const list = await agentA.get('/api/projects')
    assert.equal(list.status, 200)
    assert.ok(
      list.body.data.projects.some((project) => project.name === 'Project after refresh'),
    )

    const replayRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', previousRefreshToken)
    assert.equal(replayRes.status, 401)
  })

  await t.test('logs out and invalidates the refresh session', async () => {
    const logoutRes = await agentA.post('/api/auth/logout')
    assert.equal(logoutRes.status, 200)

    const meRes = await agentA.get('/api/auth/me')
    assert.equal(meRes.status, 401)

    const refreshRes = await agentA.post('/api/auth/refresh')
    assert.equal(refreshRes.status, 401)

    const stored = await User.findById(userA._id).select('+refreshTokenHash')
    assert.equal(stored.refreshTokenHash, undefined)
  })

  await t.test('actual server entry point starts and serves health', async () => {
    const server = await startServer(0)
    const { port } = server.address()

    const res = await fetch(`http://127.0.0.1:${port}/api/health`)
    const body = await res.json()

    assert.equal(res.status, 200)
    assert.equal(body.success, true)

    await new Promise((resolve) => server.close(resolve))
  })
})
