import { Router } from 'express'
import { getMe, login, logout, refresh, register } from '../controllers/authController.js'
import { protect } from '../middleware/auth.js'
import { authLimiter } from '../middleware/rateLimit.js'

const router = Router()

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.post('/refresh', refresh)
router.post('/logout', logout)
router.get('/me', protect, getMe)

export default router
