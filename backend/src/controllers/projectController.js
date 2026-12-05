import Project from '../models/Project.js'
import Task from '../models/Task.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { assertValidObjectId } from '../utils/assertValidObjectId.js'

export const createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body || {}

  if (typeof name !== 'string' || !name.trim()) {
    throw new AppError('Project name is required', 400)
  }

  const project = await Project.create({
    name,
    description,
    owner: req.user._id,
  })

  res.status(201).json({
    success: true,
    data: { project },
  })
})

export const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ owner: req.user._id }).sort({ createdAt: -1 })

  res.status(200).json({
    success: true,
    data: { projects },
  })
})

export const getProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params
  assertValidObjectId(projectId, 'project id')

  const project = await Project.findOne({ _id: projectId, owner: req.user._id })
  if (!project) {
    throw new AppError('Project not found', 404)
  }

  res.status(200).json({
    success: true,
    data: { project },
  })
})

export const updateProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params
  assertValidObjectId(projectId, 'project id')

  const { name, description } = req.body || {}
  const updates = {}

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError('Project name cannot be empty', 400)
    }
    updates.name = name
  }

  if (description !== undefined) {
    updates.description = description
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid fields to update', 400)
  }

  const project = await Project.findOneAndUpdate(
    { _id: projectId, owner: req.user._id },
    updates,
    { new: true, runValidators: true },
  )

  if (!project) {
    throw new AppError('Project not found', 404)
  }

  res.status(200).json({
    success: true,
    data: { project },
  })
})

export const deleteProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params
  assertValidObjectId(projectId, 'project id')

  const project = await Project.findOneAndDelete({ _id: projectId, owner: req.user._id })
  if (!project) {
    throw new AppError('Project not found', 404)
  }

  await Task.deleteMany({ project: project._id })

  res.status(200).json({
    success: true,
    message: 'Project and its tasks deleted',
    data: { id: project._id },
  })
})
