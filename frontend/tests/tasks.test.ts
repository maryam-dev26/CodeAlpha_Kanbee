import { afterEach, describe, expect, it, vi } from 'vitest'
import { createTask, deleteTask, fetchProjectTasks, updateTask, updateTaskStatus } from '../src/services/tasks'
import { normalizeTaskValues, validateTask } from '../src/utils/validation'
import type { TaskValues } from '../src/utils/validation'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function makeValues(overrides: Partial<TaskValues> = {}): TaskValues {
  return {
    title: 'Ship the task board',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
    ...overrides,
  }
}

function makeTaskBody(overrides: Record<string, unknown> = {}) {
  return {
    _id: 'task-1',
    title: 'Ship the task board',
    description: '',
    status: 'todo',
    priority: 'medium',
    project: 'project-1',
    dueDate: null,
    createdAt: '2026-12-10T00:00:00.000Z',
    updatedAt: '2026-12-10T00:00:00.000Z',
    ...overrides,
  }
}

describe('task validation', () => {
  it('requires a title with the backend minimum length', () => {
    expect(validateTask(makeValues({ title: ' ' })).title).toBe('Task title is required.')
    expect(validateTask(makeValues({ title: 'a' })).title).toBeDefined()
  })

  it('rejects an invalid due date', () => {
    expect(validateTask(makeValues({ dueDate: 'not-a-date' })).dueDate).toBe(
      'Enter a valid due date.',
    )
  })

  it('accepts and normalizes valid values', () => {
    const values = normalizeTaskValues(makeValues({ title: '  Ship it  ', dueDate: '2026-12-10' }))

    expect(values.title).toBe('Ship it')
    expect(validateTask(values)).toEqual({})
  })
})

describe('task service', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('lists the tasks for a project and parses the response', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse(200, {
        success: true,
        data: { tasks: [makeTaskBody({ status: 'done', priority: 'high' })] },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const tasks = await fetchProjectTasks('project 1')

    expect(String(fetchMock.mock.calls[0][0])).toContain('/api/tasks/project/project%201')
    expect(tasks).toEqual([
      {
        id: 'task-1',
        title: 'Ship the task board',
        description: '',
        status: 'done',
        priority: 'high',
        projectId: 'project-1',
        dueDate: null,
        createdAt: '2026-12-10T00:00:00.000Z',
        updatedAt: '2026-12-10T00:00:00.000Z',
      },
    ])
  })

  it('creates a task with the project id and selected fields', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse(201, { success: true, data: { task: makeTaskBody() } }))
    vi.stubGlobal('fetch', fetchMock)

    const task = await createTask('project-1', {
      title: 'Ship the task board',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: '2026-12-10',
    })

    expect(String(fetchMock.mock.calls[0][0])).toContain('/api/tasks')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'POST' })
    expect(JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))).toMatchObject({
      title: 'Ship the task board',
      project: 'project-1',
      dueDate: '2026-12-10',
    })
    expect(task.id).toBe('task-1')
  })

  it('updates a task without sending the project id', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse(200, {
        success: true,
        data: {
          task: makeTaskBody({
            title: 'Updated title',
            status: 'done',
            priority: 'high',
            dueDate: '2026-12-20T00:00:00.000Z',
          }),
        },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const task = await updateTask('task-1', {
      title: 'Updated title',
      description: 'Updated details',
      status: 'done',
      priority: 'high',
      dueDate: '2026-12-20',
    })

    expect(String(fetchMock.mock.calls[0][0])).toContain('/api/tasks/task-1')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'PATCH' })
    const body = JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))
    expect(body).toMatchObject({
      title: 'Updated title',
      description: 'Updated details',
      status: 'done',
      priority: 'high',
      dueDate: '2026-12-20',
    })
    expect(body).not.toHaveProperty('project')
    expect(task).toMatchObject({
      title: 'Updated title',
      status: 'done',
      priority: 'high',
      dueDate: '2026-12-20T00:00:00.000Z',
    })
  })

  it('updates only the status through the task endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse(200, {
        success: true,
        data: { task: makeTaskBody({ status: 'in-progress' }) },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const task = await updateTaskStatus('task-1', 'in-progress')

    expect(String(fetchMock.mock.calls[0][0])).toContain('/api/tasks/task-1')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'PATCH' })
    expect(JSON.parse(String((fetchMock.mock.calls[0][1] as RequestInit).body))).toEqual({
      status: 'in-progress',
    })
    expect(task).toMatchObject({ id: 'task-1', status: 'in-progress' })
  })

  it('deletes a task by id', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      jsonResponse(200, {
        success: true,
        message: 'Task deleted',
        data: { id: 'task-1' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await deleteTask('task-1')

    expect(String(fetchMock.mock.calls[0][0])).toContain('/api/tasks/task-1')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'DELETE' })
  })
})
