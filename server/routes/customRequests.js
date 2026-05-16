import { Router } from 'express'
import { createRequest, getRequests, getRequest, updateRequestStatus } from '../controllers/customRequestController.js'
import { protect, adminOnly } from '../middleware/auth.js'
import upload from '../middleware/upload.js'

const router = Router()

router.post('/', upload.single('designImage'), createRequest)
router.get('/', protect, adminOnly, getRequests)
router.get('/:id', protect, adminOnly, getRequest)
router.put('/:id', protect, adminOnly, updateRequestStatus)

export default router
