import { ApiError, apiRequest } from '../utils/api'
import { isRecord } from '../utils/isRecord'
import type { Project } from '../types/project'

const UNEXPECTED_RESPONSE_MESSAGE = 'The server returned an unexpected response. Please try again.'

export interface CreateProjectInput {
  name: string
  description: string
}

function parseProject(value: unknown): Project {
  if (!isRecord(value) || typeof value._id !== 'string' || typeof value.name !== 'string') {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return {
    id: value._id,
    name: value.name,
    description: typeof value.description === 'string' ? value.description : '',
    createdAt: typeof value.createdAt === 'string' ? value.createdAt : '',
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : '',
  }
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const payload = await apiRequest<unknown>('/api/projects', {
    method: 'POST',
    body: input,
  })
  const data = isRecord(payload) ? payload.data : null

  if (!isRecord(data)) {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return parseProject(data.project)
}

function parseProjectPayload(payload: unknown): Project {
  const data = isRecord(payload) ? payload.data : null

  if (!isRecord(data)) {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return parseProject(data.project)
}

export async function fetchProjects(): Promise<Project[]> {
  const payload = await apiRequest<unknown>('/api/projects')
  const data = isRecord(payload) ? payload.data : null

  if (!isRecord(data) || !Array.isArray(data.projects)) {
    throw new ApiError(UNEXPECTED_RESPONSE_MESSAGE, 0)
  }

  return data.projects.map(parseProject)
}

export async function fetchProject(projectId: string): Promise<Project> {
  const payload = await apiRequest<unknown>(`/api/projects/${encodeURIComponent(projectId)}`)
  return parseProjectPayload(payload)
}
