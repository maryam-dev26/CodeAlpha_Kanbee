import { ApiError, apiRequest } from '../utils/api'
import { isRecord } from '../utils/isRecord'
import { TASK_PRIORITIES, TASK_STATUSES } from '../types/task'
import type { Task, TaskPriority, TaskStatus } from '../types/task'

const UNEXPECTED_RESPONSE_MESSAGE = 'The server returned an unexpected response. Please try again.'

export interface TaskInput {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
}

export type CreateTaskInput = TaskInput

function parseTaskStatus(value: unknown): TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus) ? (value as TaskStatus) : 'todo'
}

function parseTaskPriority(value: unknown): TaskPriority {
  return TASK_PRIORITIES.includes(value as TaskPriority)
    ? (value as TaskPriority)
    : 'medium'
}

function parseProjectId(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }

  if (isRecord(value) && typeof value._id === 'string') {
    return value._id
  }

  return ''
}

function parseTask(value: unknown): Task {
  if (!isRecord(value) || typeof value._id !== 'string' || typeof value.title !== 'string') {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return {
    id: value._id,
    title: value.title,
    description: typeof value.description === 'string' ? value.description : '',
    status: parseTaskStatus(value.status),
    priority: parseTaskPriority(value.priority),
    projectId: parseProjectId(value.project),
    dueDate: typeof value.dueDate === 'string' ? value.dueDate : null,
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : '',
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : '',
  }
}

function parseTaskPayload(payload: unknown): Task {
  const data = isRecord(payload) ? payload.data : null

  if (!isRecord(data)) {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return parseTask(data.task)
}

export async function createTask(projectId: string, input: TaskInput): Promise<Task> {
  const payload = await apiRequest<unknown>('/api/tasks', {
    method: 'POST',
    body: { ...input, project: projectId },
  })

  return parseTaskPayload(payload)
}

export async function updateTask(taskId: string, input: TaskInput): Promise<Task> {
  const payload = await apiRequest<unknown>(`/api/tasks/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    body: input,
  })

  return parseTaskPayload(payload)
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus,
): Promise<Task> {
  const payload = await apiRequest<unknown>(`/api/tasks/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    body: { status },
  })

  return parseTaskPayload(payload)
}

export async function deleteTask(taskId: string): Promise<void> {
  await apiRequest<unknown>(`/api/tasks/${encodeURIComponent(taskId)}`, {
    method: 'DELETE',
  })
}

export async function fetchProjectTasks(projectId: string): Promise<Task[]> {
  const payload = await apiRequest<unknown>(
    `/api/tasks/project/${encodeURIComponent(projectId)}`,
  )
  const data = isRecord(payload) ? payload.data : null

  if (!isRecord(data) || !Array.isArray(data.tasks)) {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return data.tasks.map(parseTask)
}
