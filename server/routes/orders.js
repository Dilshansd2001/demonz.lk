import { Router } from 'express'
import { createOrder, getOrders, getOrder, updateOrderStatus } from '../controllers/orderController.js'
import { protect, adminOnly, optionalAuth } from '../middleware/auth.js'

const router = Router()

router.post('/', optionalAuth, createOrder)
router.get('/', protect, getOrders)
router.get('/:id', protect, getOrder)
router.put('/:id/status', protect, adminOnly, updateOrderStatus)

export default router
