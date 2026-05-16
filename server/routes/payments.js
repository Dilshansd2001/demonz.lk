import { Router } from 'express'
import { initPayment, paymentNotify, verifyPayment } from '../controllers/paymentController.js'
import { optionalAuth } from '../middleware/auth.js'

const router = Router()

router.post('/init', optionalAuth, initPayment)
router.post('/notify', paymentNotify)
router.get('/verify', verifyPayment)

export default router
