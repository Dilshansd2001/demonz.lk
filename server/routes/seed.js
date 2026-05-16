import { Router } from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import Product from '../models/Product.js'
import { PRODUCTS } from '../../src/data/products.js'

const router = Router()

router.post('/seed', async (req, res) => {
  try {
    const adminExists = await User.findOne({ email: 'admin@demonz.lk' })
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: 'admin@demonz.lk',
        password: 'admin',
        role: 'admin',
        phone: '+94770000000',
      })
    }

    const customerExists = await User.findOne({ email: 'kasun@example.com' })
    if (!customerExists) {
      await User.create({
        name: 'Kasun Perera',
        email: 'kasun@example.com',
        password: 'customer123',
        role: 'customer',
        phone: '+94771234567',
      })
    }

    const existingCount = await Product.countDocuments()
    if (existingCount === 0) {
      await Product.insertMany(
        PRODUCTS.map((p) => ({
          ...p,
          _id: undefined,
          id: undefined,
        }))
      )
    }

    res.json({ message: 'Seed data created successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
