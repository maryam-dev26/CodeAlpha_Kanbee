import { Router } from 'express'
import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  updateProject,
} from '../controllers/projectController.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect)

router.route('/').post(createProject).get(getProjects)

router.route('/:projectId').get(getProject).patch(updateProject).delete(deleteProject)

export default router
