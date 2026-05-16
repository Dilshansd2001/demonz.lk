import { Router } from 'express'
import { generateGeminiMockup } from '../controllers/aiController.js'

const router = Router()

router.post('/gemini-mockup', generateGeminiMockup)

export default router
