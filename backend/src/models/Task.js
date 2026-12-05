import mongoose from 'mongoose'

export const TASK_STATUSES = ['todo', 'in-progress', 'done']
export const TASK_PRIORITIES = ['low', 'medium', 'high']

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [2, 'Task title must be at least 2 characters'],
      maxlength: [150, 'Task title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: 'Status must be one of: todo, in-progress, done',
      },
      default: 'todo',
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: 'Priority must be one of: low, medium, high',
      },
      default: 'medium',
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Task project is required'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task owner is required'],
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
)

taskSchema.index({ project: 1, status: 1 })
taskSchema.index({ owner: 1, createdAt: -1 })

const Task = mongoose.model('Task', taskSchema)

export default Task
