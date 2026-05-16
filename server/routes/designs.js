import { Router } from 'express'
import { listDesigns, getDesign, createDesign, updateDesign, deleteDesign } from '../controllers/designController.js'

const router = Router()

router.get('/', listDesigns)
router.get('/:id', getDesign)
router.post('/', createDesign)
router.put('/:id', updateDesign)
router.delete('/:id', deleteDesign)

export default router
