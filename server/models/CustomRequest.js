import mongoose from 'mongoose'

const customRequestSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  size: { type: String, required: true },
  color: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  designType: { type: String, enum: ['upload', 'describe', 'reference'], default: 'upload' },
  description: String,
  imageUrl: String,
  imagePublicId: String,
  aiMockups: [{
    side: { type: String, enum: ['front', 'back'] },
    url: String,
    publicId: String,
    modelType: { type: String, enum: ['male', 'female'] },
    fit: { type: String, enum: ['oversized', 'regular'] },
    shirtColor: String,
    source: { type: String, default: 'gemini' },
  }],
  status: {
    type: String,
    enum: ['New', 'In Review', 'Mockup Ready', 'Approved', 'In Production', 'Completed', 'Declined'],
    default: 'New',
  },
  adminNotes: String,
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('CustomRequest', customRequestSchema)
