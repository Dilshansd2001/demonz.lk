import { Router } from 'express'
import {
  getProducts, getProduct, createProduct,
  updateProduct, deleteProduct, uploadImage,
} from '../controllers/productController.js'
import { protect, adminOnly } from '../middleware/auth.js'
import upload from '../middleware/upload.js'

const router = Router()

router.get('/', getProducts)
router.get('/:slug', getProduct)
router.post('/', protect, adminOnly, createProduct)
router.put('/:id', protect, adminOnly, updateProduct)
router.delete('/:id', protect, adminOnly, deleteProduct)
router.post('/upload/image', protect, adminOnly, upload.single('image'), uploadImage)

export default router
