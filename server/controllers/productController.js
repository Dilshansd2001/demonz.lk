import Product from '../models/Product.js'
import cloudinary from '../config/cloudinary.js'

export const getProducts = async (req, res) => {
  try {
    const { category, size, sort, search } = req.query
    const filter = {}
    if (category) filter.category = category
    if (size) filter.sizes = size
    if (search) filter.title = { $regex: search, $options: 'i' }

    let sortObj = { createdAt: -1 }
    if (sort === 'price_asc') sortObj = { price: 1 }
    else if (sort === 'price_desc') sortObj = { price: -1 }
    else if (sort === 'rating') sortObj = { rating: -1 }

    const products = await Product.find(filter).sort(sortObj)
    res.json({ products, count: products.length })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }
    res.json({ product })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body)
    res.status(201).json({ product })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }
    res.json({ product })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }
    if (product.images?.length) {
      for (const url of product.images) {
        const publicId = url.split('/').pop()?.split('.')[0]
        if (publicId) {
          try { await cloudinary.uploader.destroy(`demonz/${publicId}`) } catch {}
        }
      }
    }
    res.json({ message: 'Product deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }
    const url = req.file.path || `/uploads/${req.file.filename}`
    res.json({ url, publicId: req.file.filename })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
