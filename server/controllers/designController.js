import Design from '../models/Design.js'

export const listDesigns = async (req, res) => {
  try {
    const { email } = req.query
    if (!email) {
      return res.status(400).json({ message: 'Email is required' })
    }
    const designs = await Design.find({ email })
      .select('-canvasState')
      .sort({ updatedAt: -1 })
    res.json({ designs })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const getDesign = async (req, res) => {
  try {
    const design = await Design.findById(req.params.id)
    if (!design) {
      return res.status(404).json({ message: 'Design not found' })
    }
    res.json({ design })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const createDesign = async (req, res) => {
  try {
    const { email, name, canvasState, thumbnail, shirtColor, view, formState } = req.body
    if (!email || !canvasState) {
      return res.status(400).json({ message: 'Email and canvas state are required' })
    }
    const design = await Design.create({
      email,
      name: name || 'Untitled Design',
      canvasState,
      thumbnail: thumbnail || '',
      shirtColor: shirtColor || '#000000',
      view: view || 'front',
      formState: formState || {},
    })
    res.status(201).json({ design })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const updateDesign = async (req, res) => {
  try {
    const { canvasState, thumbnail, shirtColor, view, formState, name } = req.body
    const update = {}
    if (canvasState !== undefined) update.canvasState = canvasState
    if (thumbnail !== undefined) update.thumbnail = thumbnail
    if (shirtColor !== undefined) update.shirtColor = shirtColor
    if (view !== undefined) update.view = view
    if (formState !== undefined) update.formState = formState
    if (name !== undefined) update.name = name

    const design = await Design.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    )
    if (!design) {
      return res.status(404).json({ message: 'Design not found' })
    }
    res.json({ design })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

export const deleteDesign = async (req, res) => {
  try {
    const design = await Design.findByIdAndDelete(req.params.id)
    if (!design) {
      return res.status(404).json({ message: 'Design not found' })
    }
    res.json({ message: 'Design deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
