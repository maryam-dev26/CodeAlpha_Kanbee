import { Router } from 'express'
import {
  createTask,
  deleteTask,
  getProjectTasks,
  getTask,
  updateTask,
} from '../controllers/taskController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect)

router.post('/', createTask)
router.get('/project/:projectId', getProjectTasks)

router.route('/:taskId').get(getTask).patch(updateTask).delete(deleteTask)

export default router
