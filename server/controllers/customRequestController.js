import CustomRequest from '../models/CustomRequest.js'
import cloudinary from '../config/cloudinary.js'

export const createRequest = async (req, res) => {
  try {
    const { name, email, phone, size, color, quantity, designType, description } = req.body
    let imageUrl = ''
    let imagePublicId = ''
    let aiMockups = []

    if (req.file) {
      imageUrl = req.file.path || `/uploads/${req.file.filename}`
      imagePublicId = req.file.filename
    }

    if (req.body.aiMockups) {
      try {
        const parsed = JSON.parse(req.body.aiMockups)
        if (Array.isArray(parsed)) {
          aiMockups = parsed
        }
      } catch {}
    }

    const request = await CustomRequest.create({
      name, email, phone, size, color,
      quantity: quantity || 1,
      designType: designType || 'upload',
      description,
      imageUrl,
      imagePublicId,
      aiMockups,
    })

    res.status(201).json({ request })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getRequests = async (req, res) => {
  try {
    const requests = await CustomRequest.find().sort({ createdAt: -1 })
    res.json({ requests })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getRequest = async (req, res) => {
  try {
    const request = await CustomRequest.findById(req.params.id)
    if (!request) {
      return res.status(404).json({ message: 'Request not found' })
    }
    res.json({ request })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const updateRequestStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body
    const update = {}
    if (status) update.status = status
    if (adminNotes !== undefined) update.adminNotes = adminNotes

    const request = await CustomRequest.findByIdAndUpdate(req.params.id, update, { new: true })
    if (!request) {
      return res.status(404).json({ message: 'Request not found' })
    }
    res.json({ request })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
