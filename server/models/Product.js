import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  price: { type: Number, required: true },
  originalPrice: Number,
  category: { type: String, required: true, enum: ['t-shirts', 'hoodies', 'outerwear', 'accessories', 'headwear', 'bottoms'] },
  badge: String,
  rating: { type: Number, default: 4.0 },
  stock: { type: Number, default: 0 },
  images: [String],
  description: String,
  sizes: [String],
  colors: [String],
  featured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
})

productSchema.index({ category: 1 })

export default mongoose.model('Product', productSchema)
