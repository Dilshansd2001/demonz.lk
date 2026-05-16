import mongoose from 'mongoose'

const designSchema = new mongoose.Schema({
  email: { type: String, required: true, index: true },
  name: { type: String, default: 'Untitled Design' },
  canvasState: { type: String, required: true },
  thumbnail: { type: String, default: '' },
  shirtColor: { type: String, default: '#000000' },
  view: { type: String, enum: ['front', 'back'], default: 'front' },
  formState: {
    size: { type: String, default: 'L' },
    color: { type: String, default: 'Black' },
    quantity: { type: Number, default: 1 },
    description: { type: String, default: '' },
  },
}, { timestamps: true })

designSchema.index({ email: 1, updatedAt: -1 })

export default mongoose.model('Design', designSchema)
