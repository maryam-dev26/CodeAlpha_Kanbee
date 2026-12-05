import Project from '../models/Project.js'
import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { assertValidObjectId } from '../utils/assertValidObjectId.js'

function assertAllowedValue(value, allowed, label) {
  if (!allowed.includes(value)) {
    throw new AppError(`${label} must be one of: ${allowed.join(', ')}`, 400)
  }
}

function parseDueDate(value) {
  if (value === null || value === '') return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw new AppError('Invalid due date', 400)
  }
  return date
}

async function findOwnedProject(projectId, userId) {
  assertValidObjectId(projectId, 'project id')
  const project = await Project.findOne({ _id: projectId, owner: userId })
  if (!project) {
    throw new AppError('Project not found', 404)
  }
  return project
}

export const createTask = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    status,
    priority,
    dueDate,
    project: projectId,
  } = req.body || {}

  if (!projectId) {
    throw new AppError('Project is required', 400)
  }

  const project = await findOwnedProject(projectId, req.user._id)

  if (typeof title !== 'string' || !title.trim()) {
    throw new AppError('Task title is required', 400)
  }

  if (status !== undefined) assertAllowedValue(status, TASK_STATUSES, 'Status')
  if (priority !== undefined) assertAllowedValue(priority, TASK_PRIORITIES, 'Priority')

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate: dueDate !== undefined ? parseDueDate(dueDate) : null,
    project: project._id,
    owner: req.user._id,
  })

  res.status(201).json({
    success: true,
    data: { task },
  })
})

export const getProjectTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params
  const project = await findOwnedProject(projectId, req.user._id)

  const filter = { project: project._id, owner: req.user._id }
  const { status, priority } = req.query

  if (status !== undefined) {
    assertAllowedValue(status, TASK_STATUSES, 'Status')
    filter.status = status
  }

  if (priority !== undefined) {
    assertAllowedValue(priority, TASK_PRIORITIES, 'Priority')
    filter.priority = priority
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 })

  res.status(200).json({
    success: true,
    data: { tasks },
  })
})

export const getTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params
  assertValidObjectId(taskId, 'task id')

  const task = await Task.findOne({ _id: taskId, owner: req.user._id })
  if (!task) {
    throw new AppError('Task not found', 404)
  }

  res.status(200).json({
    success: true,
    data: { task },
  })
})

export const updateTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params
  assertValidObjectId(taskId, 'task id')

  const { title, description, status, priority, dueDate } = req.body || {}
  const updates = {}

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim()) {
      throw new AppError('Task title cannot be empty', 400)
    }
    updates.title = title
  }

  if (description !== undefined) {
    updates.description = description
  }

  if (status !== undefined) {
    assertAllowedValue(status, TASK_STATUSES, 'Status')
    updates.status = status
  }

  if (priority !== undefined) {
    assertAllowedValue(priority, TASK_PRIORITIES, 'Priority')
    updates.priority = priority
  }

  if (dueDate !== undefined) {
    updates.dueDate = parseDueDate(dueDate)
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid fields to update', 400)
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, owner: req.user._id },
    updates,
    { new: true, runValidators: true },
  )

  if (!task) {
    throw new AppError('Task not found', 404)
  }

  res.status(200).json({
    success: true,
    data: { task },
  })
})

export const deleteTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params
  assertValidObjectId(taskId, 'task id')

  const task = await Task.findOneAndDelete({ _id: taskId, owner: req.user._id })
  if (!task) {
    throw new AppError('Task not found', 404)
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted',
    data: { id: task._id },
  })
})
